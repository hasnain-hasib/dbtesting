// prisma/tests/04-upgrade-pro.js
const {
  prisma, Plan, PaymentStatus, SensorStatus, quotas,
  assert, log, ensureUser,
} = require('./utils');

(async () => {
  const user = await ensureUser();
  log('  Upgrading to PRO…');

  await prisma.payment.create({
    data: {
      userId: user.id,
      plan: Plan.PRO,
      amount: 29.99,
      currency: 'USD',
      status: PaymentStatus.COMPLETED,
    },
  });

  await prisma.subscription.upsert({
    where:  { userId: user.id },
    create: { userId: user.id, plan: Plan.PRO },
    update: { plan: Plan.PRO },
  });

  let sensors = await prisma.sensor.findMany({ where: { userId: user.id }});
  const need = quotas.PRO - sensors.length;

  for (let i = 0; i < need; i++) {
    await prisma.sensor.create({
      data: {
        uid:  `sensor-${user.id}-${sensors.length + i + 1}`,
        userId: user.id,
        name:  `ProSensor-${sensors.length + i + 1}`,
        status: SensorStatus.INACTIVE,
      },
    });
  }

  sensors = await prisma.sensor.findMany({ where: { userId: user.id }});
  assert(sensors.length === quotas.PRO, 'Upgrade‑to‑PRO quota mismatch');

  log(' PRO plan now has 3 sensors');
  await prisma.$disconnect();
})();
