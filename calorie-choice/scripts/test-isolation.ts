import { withBranchScope } from "../src/lib/db-helpers";
import prisma from "../src/lib/db";

async function testIsolation() {
  console.log("Starting integration test for data isolation...");
  
  // 1. Create two test branches
  const branchA = await prisma.branch.create({
    data: { name: "Test Branch A", code: "TBA01", address: "A", city: "A", state: "A", pincode: "1", phone: "1", createdBy: "test" }
  });
  
  const branchB = await prisma.branch.create({
    data: { name: "Test Branch B", code: "TBB01", address: "B", city: "B", state: "B", pincode: "2", phone: "2", createdBy: "test" }
  });

  // 2. Create an order in Branch A
  await prisma.order.create({
    data: {
      branchId: branchA.id,
      totalAmount: 100,
      remark: "Order for Branch A"
    }
  });

  // 3. Create an order in Branch B
  await prisma.order.create({
    data: {
      branchId: branchB.id,
      totalAmount: 200,
      remark: "Order for Branch B"
    }
  });

  // 4. Simulate a Branch Admin session for Branch A
  const sessionA = {
    user: { role: "BRANCH_ADMIN", branchId: branchA.id, email: "adminA@test.com" }
  };

  try {
    await withBranchScope(sessionA, async (scopedPrisma) => {
      // 5. Attempt to fetch all orders
      const orders = await scopedPrisma.order.findMany();
      
      console.log(`Found ${orders.length} orders for Branch A admin.`);
      
      const containsBranchB = orders.some((o: any) => o.branchId === branchB.id);
      
      if (containsBranchB) {
        console.error("❌ TEST FAILED: Branch A admin was able to fetch Branch B's order.");
        process.exit(1);
      } else if (orders.length !== 1) {
        console.error("❌ TEST FAILED: Unexpected number of orders returned.");
        process.exit(1);
      } else {
        console.log("✅ TEST PASSED: Branch Admin A is successfully isolated to Branch A's data.");
      }
    });
  } catch (error) {
    console.error("Test failed with exception:", error);
    process.exit(1);
  } finally {
    // Cleanup
    await prisma.order.deleteMany({ where: { branchId: { in: [branchA.id, branchB.id] } } });
    await prisma.branch.deleteMany({ where: { id: { in: [branchA.id, branchB.id] } } });
    await prisma.$disconnect();
  }
}

testIsolation();
