-- DropForeignKey
ALTER TABLE "tasks" DROP CONSTRAINT "tasks_assignedId_fkey";

-- AlterTable
ALTER TABLE "tasks" ALTER COLUMN "status" SET DEFAULT 'pending',
ALTER COLUMN "priority" SET DEFAULT 'low',
ALTER COLUMN "assignedId" DROP NOT NULL;

-- AddForeignKey
ALTER TABLE "tasks" ADD CONSTRAINT "tasks_assignedId_fkey" FOREIGN KEY ("assignedId") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
