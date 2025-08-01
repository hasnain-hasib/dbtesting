const { prisma, log } = require('./utils');
(async () => {
  log('🗑   Deleting account…');
  const user = await prisma.user.findFirst();
  if (user) await prisma.user.delete({ where: { id: user.id }});
  log(' Account gone; cascading wiped everything');
  await prisma.$disconnect();
})();
