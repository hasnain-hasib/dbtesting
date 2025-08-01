const { PrismaClient, Plan } = require('@prisma/client');
const prisma = new PrismaClient();
const assert = (c, m) => { if (!c) throw new Error(m); };

async function main() {
  const user = await prisma.user.findFirst({
    include: { sensors: true, subscription: true }
  });
  if (!user) { console.log('ℹ No user – nothing to validate'); return; }

  const plan        = user.subscription?.plan;
  const sensorCount = user.sensors.length;
  const regCount    = await prisma.sensorRegistration.count();
  const mqttCount   = await prisma.mqttEndpoint.count();

  const quota = { HOBBY: 1, REGULAR: 2, PRO: 3 }[plan] ?? 0;

  assert(sensorCount === quota,
      `Sensor quota mismatch – expected ${quota}, got ${sensorCount}`);
  assert(regCount === sensorCount,
      `SensorRegistration mismatch – expected ${sensorCount}, got ${regCount}`);
  assert(mqttCount === sensorCount,
      `MqttEndpoint mismatch – expected ${sensorCount}, got ${mqttCount}`);

  console.log(` Plan ${plan}, sensors:${sensorCount}, WG rows:${regCount}, MQTT rows:${mqttCount}`);
}

main().catch(console.error).finally(()=>prisma.$disconnect());
