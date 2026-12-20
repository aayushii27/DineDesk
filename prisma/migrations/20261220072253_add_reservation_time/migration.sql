/*
  Warnings:

  - Added the required column `time` to the `Reservation` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Reservation" ADD COLUMN     "time" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Reservation_date_time_status_idx" ON "Reservation"("date", "time", "status");

-- CreateIndex
CREATE INDEX "Reservation_userId_idx" ON "Reservation"("userId");
