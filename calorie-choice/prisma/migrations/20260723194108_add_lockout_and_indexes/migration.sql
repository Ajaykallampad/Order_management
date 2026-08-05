-- AlterTable
ALTER TABLE "Admin" ADD COLUMN     "failedLoginAttempts" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "lockedUntil" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "BranchProduct_branchId_isAvailable_idx" ON "BranchProduct"("branchId", "isAvailable");

-- CreateIndex
CREATE INDEX "DailyMenu_branchId_date_idx" ON "DailyMenu"("branchId", "date");

-- CreateIndex
CREATE INDEX "Order_branchId_status_idx" ON "Order"("branchId", "status");

-- CreateIndex
CREATE INDEX "Order_branchId_createdAt_idx" ON "Order"("branchId", "createdAt");
