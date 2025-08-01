const assert = require('node:assert');
const { PrismaClient, SensorStatus } = require('@prisma/client');
const prisma = new PrismaClient();

/** Returns { sensors, regs, mqtt } counts for the first (and only) user */
async function counts () {
  const user = await prisma.user.findFirst();
  if (!user) return { sensors: 0, regs: 0, mqtt: 0 };

  const [sensors, regs, mqtt] = await Promise.all([
    prisma.sensor.count({ where: { userId: user.id } }),
    prisma.sensorRegistration.count({
      where: { sensor: { userId: user.id } },
    }),
    prisma.mqttEndpoint.count({
      where: { sensor: { userId: user.id } },
    }),
  ]);

  return { sensors, regs, mqtt };
}

module.exports = { prisma, assert, counts, SensorStatus };
