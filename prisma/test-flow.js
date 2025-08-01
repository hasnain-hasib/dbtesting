// dbtest/prisma/test-flow.js
const { PrismaClient } = require('@prisma/client');
const { execSync } = require('node:child_process');
const prisma = new PrismaClient();

async function main() {
  console.log('--- 1. RESET DB & MIGRATE ---');
  // if you want to drop all data each run:
  await prisma.$executeRaw`TRUNCATE TABLE sensor_data, sensor_registrations, sensors, stripe_payments, sso_identities, users RESTART IDENTITY CASCADE`;
  
  console.log('--- 2. SSO: create user + identity ---');
  const user = await prisma.users.create({
    data: {
      email: 'alice@example.com',
      sso_identities: {
        create: {
          provider: 'google',
          provider_user_id: 'google‑alice‑123'
        }
      }
    },
    include: { sso_identities: true }
  });
  console.log('User + SSO →', user);

  console.log('--- 3. PAYMENT: Alice pays for "regular" (2 sensors) ---');
  const payment = await prisma.stripe_payments.create({
    data: {
      user_id: user.id,
      stripe_charge_id: 'ch_test_001',
      plan: 'regular',
      amount: 2000
    }
  });
  console.log('Payment →', payment);

  console.log('--- 4. ASSIGN SENSORS up to plan quota ---');
  const planQuota = { hobby: 1, regular: 2, pro: 3 };
  const want = planQuota[payment.plan];
  for (let i = 0; i < want; i++) {
    const sensor = await prisma.sensors.create({
      data: {
        uid: `sensor‑${i + 1}`,
        user_id: user.id
      }
    });
    console.log(`Created sensor #${i + 1} →`, sensor.uid);
  }

  console.log('--- 5. Mimic manual registration for each INACTIVE sensor ---');
  const inactive = await prisma.sensors.findMany({
    where: { status: 'INACTIVE' },
    select: { uid: true }
  });

  for (const { uid } of inactive) {
    execSync(`node prisma/seed-registration.js ${uid}`, { stdio: 'inherit' });
  }

  console.log('--- 6. STREAM 5 telemetry rows ---');
  const [firstSensor] = await prisma.sensors.findMany({ where: { user_id: user.id } });
  for (let j = 0; j < 5; j++) {
    const point = await prisma.sensor_data.create({
      data: {
        sensor_id: firstSensor.id,
        // timestamp spaced by 1 minute
        time: new Date(Date.now() + j * 60_000),
        value: Math.random() * 100
      }
    });
    console.log(`Data #${j + 1} →`, point.value.toFixed(2));
  }

  console.log('--- 7. FINAL CHECK (Prisma Studio) ---');
  console.log('  Run: npx prisma studio --schema=./schema.prisma');
}

main()
  .catch(e => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());