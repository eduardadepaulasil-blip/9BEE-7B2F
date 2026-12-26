-- AlterTable
ALTER TABLE "individual_sessions" ADD COLUMN     "slotId" TEXT;

-- CreateTable
CREATE TABLE "scheduling_slots" (
    "id" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "label" TEXT NOT NULL,
    "capacity" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "scheduling_slots_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "individual_sessions" ADD CONSTRAINT "individual_sessions_slotId_fkey" FOREIGN KEY ("slotId") REFERENCES "scheduling_slots"("id") ON DELETE SET NULL ON UPDATE CASCADE;
