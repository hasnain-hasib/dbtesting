const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function main() {
  console.log('Creating SSO user...');
  
  const user = await prisma.user.upsert({
    where: { googleId: 'fake-google-000' },
    update: {},
    create: {
      email: 'test@example.com',
      name: 'Test User',
      googleId: 'fake-google-000',
      stripeCustomerId: null
    }
  });
  
  console.log('✅ SSO user created/updated:', user);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });