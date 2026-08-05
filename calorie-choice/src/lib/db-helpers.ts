import prisma from "./db";

export async function withBranchScope(session: any, callback: (prismaClient: any) => Promise<any>) {
  if (!session || !session.user) {
    throw new Error("Unauthorized");
  }

  const { role, branchId } = session.user;

  if (role === "SUPER_ADMIN") {
    // Wrap SUPER_ADMIN calls in a transaction that sets the role to SUPER_ADMIN for RLS bypass
    return prisma.$transaction(async (tx) => {
      await tx.$executeRaw`SET LOCAL app.role = ${role}`;
      // Note: we must also pass the transaction client (tx) so the RLS takes effect for the queries
      return callback(tx);
    });
  }

  if (role === "BRANCH_ADMIN" || role === "BRANCH_STAFF") {
    if (!branchId) {
      throw new Error("Branch Admin must be assigned to a branch");
    }

    // Wrap the operation with Prisma extension to enforce branch filtering in JS
    // AND run it inside a transaction that sets RLS context for Postgres
    const branchPrisma = prisma.$extends({
      query: {
        $allModels: {
          async $allOperations({ model, operation, args, query }) {
            const isolatedModels = ["Order", "OrderItem", "BranchProduct", "DailyMenu"];
            
            if (isolatedModels.includes(model)) {
              const a = args as any;
              if (operation.startsWith("find") || operation === "count" || operation === "groupBy") {
                a.where = { ...a.where, branchId };
              } else if (operation === "create" || operation === "createMany") {
                if (a.data) {
                    if (Array.isArray(a.data)) {
                        a.data = a.data.map((d: any) => ({ ...d, branchId }));
                    } else {
                        a.data.branchId = branchId;
                    }
                }
              } else if (operation === "update" || operation === "updateMany" || operation === "delete" || operation === "deleteMany") {
                a.where = { ...a.where, branchId };
              }
            }
            return query(args);
          },
        },
      },
    });

    return branchPrisma.$transaction(async (tx) => {
      await tx.$executeRaw`SET LOCAL app.role = ${role}`;
      await tx.$executeRaw`SET LOCAL app.branch_id = ${branchId}`;
      return callback(tx);
    });
  }

  throw new Error("Invalid role");
}
