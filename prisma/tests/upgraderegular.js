// prisma/tests/03-upgrade-regular.js
const {
  prisma, Plan, PaymentStatus, SensorStatus, quotas,
  assert, log, ensureUser,
} = require('./utils');

(async () => {
  const user = await ensureUser();
  log('⬆ Upgrading to REGULAR…');

  // Record payment
  await prisma.payment.create({
    data: {
      userId: user.id,
      plan: Plan.REGULAR,
      amount: 19.99,
      currency: 'USD',
      status: PaymentStatus.COMPLETED,
    },
  });

  // Upsert subscription
  await prisma.subscription.upsert({
    where:  { userId: user.id },
    create: { userId: user.id, plan: Plan.REGULAR },
    update: { plan: Plan.REGULAR },
  });

  // Provision sensors up to REGULAR quota
  let sensors = await prisma.sensor.findMany({ where: { userId: user.id }});
  const need = quotas.REGULAR - sensors.length;

  for (let i = 0; i < need; i++) {
    await prisma.sensor.create({
      data: {
        uid:  `sensor-${user.id}-${sensors.length + i + 1}`,
        userId: user.id,
        name:  `RegularSensor-${sensors.length + i + 1}`,
        status: SensorStatus.INACTIVE,
      },
    });
  }

  sensors = await prisma.sensor.findMany({ where: { userId: user.id }});
  assert(sensors.length === quotas.REGULAR, 'Upgrade‑to‑REGULAR quota mismatch');

  log(' REGULAR plan now has 2 sensors');
  await prisma.$disconnect();
})();
