const { prisma, assert, log } = require('./utils');
(async () => {
  log('👤  Signing up via SSO…');
  await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name:  'Demo Tester',
      googleId: 'google‑demo‑1'
    }
  });
  const u = await prisma.user.count();
  assert(u === 1, 'User not created');
  log(' 1 user present');
  await prisma.$disconnect();
})();
