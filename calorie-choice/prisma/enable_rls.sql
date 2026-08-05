-- Enable Row Level Security on core models
ALTER TABLE "Order" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OrderItem" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "BranchProduct" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "DailyMenu" ENABLE ROW LEVEL SECURITY;

-- Create policies for Branch Admins and Staff
-- They should only be able to view and modify data belonging to their branch.
-- This assumes `app.branch_id` is set via `SET LOCAL app.branch_id = '...'` in the Prisma transaction.

CREATE POLICY "Branch users can manage their orders" 
ON "Order" 
FOR ALL 
USING (
  "branchId" = current_setting('app.branch_id', true)::text 
  OR current_setting('app.role', true)::text = 'SUPER_ADMIN'
);

CREATE POLICY "Branch users can manage their order items" 
ON "OrderItem" 
FOR ALL 
USING (
  EXISTS (
    SELECT 1 FROM "Order" 
    WHERE "Order"."id" = "OrderItem"."orderId" 
    AND (
      "Order"."branchId" = current_setting('app.branch_id', true)::text 
      OR current_setting('app.role', true)::text = 'SUPER_ADMIN'
    )
  )
);

CREATE POLICY "Branch users can manage their branch products" 
ON "BranchProduct" 
FOR ALL 
USING (
  "branchId" = current_setting('app.branch_id', true)::text 
  OR current_setting('app.role', true)::text = 'SUPER_ADMIN'
);

CREATE POLICY "Branch users can manage their daily menus" 
ON "DailyMenu" 
FOR ALL 
USING (
  "branchId" = current_setting('app.branch_id', true)::text 
  OR current_setting('app.role', true)::text = 'SUPER_ADMIN'
);
