// prisma/tests/05-downgrade-regular.js
const {
  prisma, Plan, PaymentStatus, SensorStatus, quotas, assert, log, ensureUser,
} = require('./utils');
const { deactivateSensor } = require('../helpers/sensorLifecycle'); // NEW

(async () => {
  const user = await ensureUser();
  log('⬇ Downgrading to REGULAR…');

  await prisma.payment.create({
    data: {
      userId: user.id,
      plan: Plan.REGULAR,
      amount: 19.99,
      currency: 'USD',
      status: PaymentStatus.COMPLETED,
    },
  });

  await prisma.subscription.upsert({
    where: { userId: user.id },
    create: { userId: user.id, plan: Plan.REGULAR },
    update: { plan: Plan.REGULAR },
  });

  const keep = quotas.REGULAR;
  // fetch sensors sorted: INACTIVE first for safe deletion
  const sensors = await prisma.sensor.findMany({
    where: { userId: user.id },
    orderBy: { status: 'asc' },
  });

  for (let i = keep; i < sensors.length; i++) {
    await deactivateSensor(sensors[i].id); // <-- CLEANUP
    await prisma.sensor.delete({ where: { id: sensors[i].id }});
    log(`🗑 Removed ${sensors[i].uid}`);
  }

  const final = await prisma.sensor.count({ where: { userId: user.id }});
  assert(final === keep, 'Downgrade‑to‑REGULAR quota mismatch');
  log(' REGULAR plan now has 2 sensors');
  await prisma.$disconnect();
})();