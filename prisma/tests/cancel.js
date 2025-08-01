// prisma/tests/06-cancel.js
const { prisma, log, ensureUser } = require('./utils');
const { deactivateSensor } = require('../helpers/sensorLifecycle');

(async () => {
  const user = await ensureUser();
  log('📪 Canceling subscription and wiping sensors…');

  // end subscription
  await prisma.subscription.updateMany({
    where: { userId: user.id, endedAt: null },
    data: { endedAt: new Date() },
  });

  // deactivate + delete every sensor
  const sensors = await prisma.sensor.findMany({
    where: { userId: user.id }
  });

  for (const s of sensors) {
    await deactivateSensor(s.id);
  }

  await prisma.sensor.deleteMany({
    where: { userId: user.id }
  });

  // verify cleanup
  const remain = await prisma.sensor.count({ where: { userId: user.id }});
  if (remain) throw new Error('Sensors remain after cancel');

  log('Subscription canceled & all WG/MQTT rows removed');
  await prisma.$disconnect();
})();