// prisma/register-all.js
const { PrismaClient, SensorStatus } = require('@prisma/client');
const { registerSensor } = require('./helpers/sensorLifecycle');

const prisma = new PrismaClient();

(async () => {
  const inactive = await prisma.sensor.findMany({
    where: { status: SensorStatus.INACTIVE },
    select: { uid: true },
  });

  for (const { uid } of inactive) {
    await registerSensor({ uid }); // fake values auto‑generated
    console.log(`
       Registered ${uid}`);
  }

  await prisma.$disconnect();
})();