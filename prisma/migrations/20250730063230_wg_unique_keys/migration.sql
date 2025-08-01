/*
  Warnings:

  - A unique constraint covering the columns `[publicKey]` on the table `sensor_registrations` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[vpnIp]` on the table `sensor_registrations` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "sensor_registrations_publicKey_key" ON "sensor_registrations"("publicKey");

-- CreateIndex
CREATE UNIQUE INDEX "sensor_registrations_vpnIp_key" ON "sensor_registrations"("vpnIp");
