const { prisma, SensorStatus, assert, log } = require('./utils');
const uid = process.argv[2];
if (!uid) { console.error('Pass UID'); process.exit(1); }

(async () => {
  log(`  Registering ${uid}…`);
  const sensor = await prisma.sensor.findFirst({ where: { uid }});
  assert(sensor, 'No such sensor');
  assert(sensor.status === SensorStatus.INACTIVE, 'Already active');

  await prisma.sensorRegistration.create({
    data: { sensorId: sensor.id, publicKey: `wg-key-${Date.now()}` }
  });
  await prisma.sensor.update({ where: { id: sensor.id },
    data: { status: SensorStatus.ACTIVE } });

  log('  Sensor ACTIVE & key stored');
  await prisma.$disconnect();
})();
