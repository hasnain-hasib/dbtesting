// prisma/tests/02-pay-hobby.js
const {
  prisma, Plan, PaymentStatus, SensorStatus, quotas, assert, log, ensureUser,
} = require('./utils');

(async () => {
  const user = await ensureUser();
  log('💳  Purchasing HOBBY…');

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
    where:  { userId: user.id },
    create: { userId: user.id, plan: Plan.HOBBY },
    update: { plan: Plan.HOBBY },
  });

  // Provision sensors up to quota
  const existing = await prisma.sensor.count({ where: { userId: user.id } });
  for (let i = existing; i < quotas.HOBBY; i++) {
    await prisma.sensor.create({
      data: {
        uid:  `sensor-${user.id}-${i + 1}`,
        userId: user.id,
        name: `HobbySensor-${i + 1}`,
        status: SensorStatus.INACTIVE,
      },
    });
  }

  const total = await prisma.sensor.count({ where: { userId: user.id } });
  assert(total === quotas.HOBBY, 'Sensor quota mismatch');

  log('  HOBBY plan ready with 1 inactive sensor');
  await prisma.$disconnect();
})();
