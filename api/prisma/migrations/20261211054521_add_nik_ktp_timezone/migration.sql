-- AlterTable
ALTER TABLE "Job" ADD COLUMN     "timeZone" TEXT DEFAULT 'WITA';

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "ktpPhoto" TEXT,
ADD COLUMN     "nik" TEXT;
