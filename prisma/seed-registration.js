// prisma/seed-registration.js
const { PrismaClient, SensorStatus } = require('@prisma/client');
const { registerSensor } = require('./helpers/sensorLifecycle');
const prisma = new PrismaClient();

// grab args (all optional now)
let [uid, pubKey, vpnIp, ssid, passEnc] = process.argv.slice(2);

async function main() {
  // If UID missing, auto‑pick first INACTIVE sensor
  if (!uid) {
    const sensor = await prisma.sensor.findFirst({
      where: { status: SensorStatus.INACTIVE },
      orderBy: { uid: 'asc' }, // or id: 'asc'
      select: { uid: true },
    });
    if (!sensor) {
      console.log('ℹ No INACTIVE sensors found – nothing to register.');
      return;
    }
    uid = sensor.uid;
  }

  await registerSensor({
    uid,
    publicKey: pubKey,
    vpnIp,
    wifiSsid: ssid,
    wifiPassEnc: passEnc
  });

  console.log(` Registered ${uid}`);
}

main().catch(console.error).finally(() => prisma.$disconnect());