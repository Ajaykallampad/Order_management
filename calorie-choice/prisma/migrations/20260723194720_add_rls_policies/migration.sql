-- Enable Row Level Security
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BranchProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyMenu" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Product" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "Branch" ENABLE ROW LEVEL SECURITY;

-- Super Admin bypass policy for all tables
CREATE POLICY super_admin_all_order ON "Order" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');
CREATE POLICY super_admin_all_orderitem ON "OrderItem" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');
CREATE POLICY super_admin_all_branchproduct ON "BranchProduct" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');
CREATE POLICY super_admin_all_dailymenu ON "DailyMenu" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');
CREATE POLICY super_admin_all_product ON "Product" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');
CREATE POLICY super_admin_all_branch ON "Branch" FOR ALL USING (current_setting('app.role', true) = 'SUPER_ADMIN');

-- Branch Admin / Staff isolation policies
CREATE POLICY branch_isolation_order ON "Order" FOR ALL USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF') AND "branchId" = current_setting('app.branch_id', true)
);

CREATE POLICY branch_isolation_orderitem ON "OrderItem" FOR ALL USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF') AND 
  "orderId" IN (SELECT id FROM "Order" WHERE "branchId" = current_setting('app.branch_id', true))
);

CREATE POLICY branch_isolation_branchproduct ON "BranchProduct" FOR ALL USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF') AND "branchId" = current_setting('app.branch_id', true)
);

CREATE POLICY branch_isolation_dailymenu ON "DailyMenu" FOR ALL USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF') AND "branchId" = current_setting('app.branch_id', true)
);

-- Branch Admins can READ ALL products and branches, but cannot write
CREATE POLICY branch_read_product ON "Product" FOR SELECT USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF')
);

CREATE POLICY branch_read_branch ON "Branch" FOR SELECT USING (
  current_setting('app.role', true) IN ('BRANCH_ADMIN', 'BRANCH_STAFF')
);