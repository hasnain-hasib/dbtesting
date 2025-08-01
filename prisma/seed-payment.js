const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const planPricing = {
  HOBBY: 9.99,
  REGULAR: 19.99,
  PRO: 39.99
};

const sensorCounts = {
  HOBBY: 1,
  REGULAR: 2,
  PRO: 3
};

async function main() {
  const plan = process.argv[2];
  
  if (!plan || !['HOBBY', 'REGULAR', 'PRO'].includes(plan)) {
    console.error('Usage: node seed-payment.js <HOBBY|REGULAR|PRO>');
    process.exit(1);
  }
  
  console.log(`Setting up ${plan} plan...`);
  
  // 1. Find the SSO user
  const user = await prisma.user.findUnique({
    where: { googleId: 'fake-google-000' }
  });
  
  if (!user) {
    console.error('❌ SSO user not found. Run seed:sso first.');
    process.exit(1);
  }
  
  // 2. Create payment record
  const payment = await prisma.payment.create({
    data: {
      userId: user.id,
      plan: plan,
      amount: planPricing[plan],
      currency: 'USD',
      status: 'COMPLETED',
      gatewayTxnId: `fake-txn-${Date.now()}`
    }
  });
  
  console.log('✅ Payment created:', payment);
  
  // 3. Upsert subscription
  const subscription = await prisma.subscription.upsert({
    where: { userId: user.id },
    update: {
      plan: plan,
      startedAt: new Date()
    },
    create: {
      userId: user.id,
      plan: plan,
      stripeSubscriptionId: `fake-sub-${Date.now()}`
    }
  });
  
  console.log('✅ Subscription created/updated:', subscription);
  
  // 4. Provision sensors based on plan
  const sensorCount = sensorCounts[plan];
  
  // Delete existing sensors for this user
  await prisma.sensor.deleteMany({
    where: { userId: user.id }
  });
  
  // Create new sensors
  const sensors = [];
  for (let i = 1; i <= sensorCount; i++) {
    const sensor = await prisma.sensor.create({
      data: {
        uid: `sensor-${user.id}-${i}`,
        name: `${plan} Sensor ${i}`,
        ip: `192.168.1.${100 + i}`,
        userId: user.id
      }
    });
    sensors.push(sensor);
  }
  
  console.log(`✅ ${sensorCount} sensors provisioned:`, sensors.map(s => s.uid));
  console.log(`🎉 ${plan} plan setup complete!`);
}

main()
  .catch((e) => {
    console.error('❌ Error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });