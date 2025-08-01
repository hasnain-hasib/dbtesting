// prisma/tests/13-downgrade-hobby.js
const {
  prisma, Plan, PaymentStatus, SensorStatus, quotas, assert, log, ensureUser,
} = require('./utils');
const { deactivateSensor } = require('../helpers/sensorLifecycle');

(async () => {
  const user = await ensureUser();
  log('⬇ Downgrading to HOBBY…');

  await prisma.payment.create({
    data: {
      userId: user.id,
      plan: Plan.HOBBY,
      amount: 9.99,
      currency: 'USD',
      status: PaymentStatus.COMPLETED,
    },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: { userId: user.id, plan: Plan.HOBBY },
    update: { plan: Plan.HOBBY },
  });

  const keep = quotas.HOBBY;
  const sensors = await prisma.sensor.findMany({
    where: { userId: user.id },
    orderBy: { status: 'asc' }, // delete INACTIVE first
  });

  for (let i = keep; i < sensors.length; i++) {
    await deactivateSensor(sensors[i].id);
    await prisma.sensor.delete({ where: { id: sensors[i].id }});
    log(`🗑 Removed ${sensors[i].uid}`);
  }

  const final = await prisma.sensor.count({ where: { userId: user.id }});
  assert(final === keep, 'Downgrade‑to‑HOBBY quota mismatch');
  log(' HOBBY plan now has 1 sensor');
  await prisma.$disconnect();
})();