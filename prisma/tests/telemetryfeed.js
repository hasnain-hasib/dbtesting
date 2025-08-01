// prisma/tests/90-telemetry-feed.js
const { PrismaClient, SensorStatus } = require('@prisma/client');
const prisma = new PrismaClient();

function random(min, max) {
  return +(Math.random() * (max - min) + min).toFixed(6);
}

async function sendBatch() {
  // Refresh list each tick in case new sensors become ACTIVE
  const sensors = await prisma.sensor.findMany({
    where: { status: SensorStatus.ACTIVE },
    select: { id: true, uid: true },
  });

  if (sensors.length === 0) {
    console.log('ℹ  No ACTIVE sensors ‑ waiting…');
    return;
  }

  const now = new Date();

  for (const s of sensors) {
    const mse  = random(0.001, 0.1);
    const svdd = random(0.0, 1.0);

    await prisma.sensorData.create({
      data: {
        sensorId:  s.id,
        mse,
        svddScore: svdd,
        timestamp: now,
      },
    });

    console.log(
      `Sensor ${s.uid} | MSE: ${mse.toFixed(6)} | SVDD: ${svdd.toFixed(6)} | @ ${now.toISOString()}`
    );
  }
}

console.log(' Streaming telemetry every 5 s for ACTIVE sensors (Ctrl+C to stop)…');
sendBatch();                                    // first batch immediately
const interval = setInterval(sendBatch, 5000);  // then every 5 s

process.on('SIGINT', async () => {
  clearInterval(interval);
  await prisma.$disconnect();
  console.log('\n Feed stopped. Bye!');
  process.exit(0);
});
