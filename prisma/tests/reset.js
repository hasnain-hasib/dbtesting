const { prisma, log } = require('./utils');
(async () => {
  log('🔄  Resetting DB…');
  await prisma.$executeRaw`TRUNCATE TABLE sensor_data, sensor_registrations,
      sensors, payments, subscriptions, users RESTART IDENTITY CASCADE`;
  log(' DB empty');
  await prisma.$disconnect();
})();
