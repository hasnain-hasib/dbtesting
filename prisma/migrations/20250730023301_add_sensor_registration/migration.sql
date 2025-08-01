-- CreateTable
CREATE TABLE "sensor_registrations" (
    "id" TEXT NOT NULL,
    "sensorId" TEXT NOT NULL,
    "publicKey" TEXT NOT NULL,
    "registeredAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "sensor_registrations_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "sensor_registrations" ADD CONSTRAINT "sensor_registrations_sensorId_fkey" FOREIGN KEY ("sensorId") REFERENCES "sensors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
