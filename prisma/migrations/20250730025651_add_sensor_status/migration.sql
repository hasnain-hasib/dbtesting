-- CreateEnum
CREATE TYPE "SensorStatus" AS ENUM ('INACTIVE', 'ACTIVE');

-- AlterTable
ALTER TABLE "sensors" ADD COLUMN     "status" "SensorStatus" NOT NULL DEFAULT 'INACTIVE';
