/*
  Warnings:

  - You are about to drop the column `registeredAt` on the `sensor_registrations` table. All the data in the column will be lost.
  - Added the required column `vpnIp` to the `sensor_registrations` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "sensor_registrations" DROP COLUMN "registeredAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "vpnIp" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "mqtt_endpoints" (
    "sensorId" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "qos" INTEGER NOT NULL DEFAULT 0,
    "retain" BOOLEAN NOT NULL DEFAULT false,
    "lastSeen" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "mqtt_endpoints_pkey" PRIMARY KEY ("sensorId")
);

-- CreateTable
CREATE TABLE "wifi_secrets" (
    "id" TEXT NOT NULL,
    "sensorId" TEXT NOT NULL,
    "ssid" TEXT NOT NULL,
    "passEnc" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "wifi_secrets_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "mqtt_endpoints_topic_key" ON "mqtt_endpoints"("topic");

-- CreateIndex
CREATE UNIQUE INDEX "wifi_secrets_sensorId_key" ON "wifi_secrets"("sensorId");

-- AddForeignKey
ALTER TABLE "mqtt_endpoints" ADD CONSTRAINT "mqtt_endpoints_sensorId_fkey" FOREIGN KEY ("sensorId") REFERENCES "sensors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wifi_secrets" ADD CONSTRAINT "wifi_secrets_sensorId_fkey" FOREIGN KEY ("sensorId") REFERENCES "sensors"("id") ON DELETE CASCADE ON UPDATE CASCADE;
