// prisma/helpers/sensorLifecycle.js
const {
  PrismaClient,
  SensorStatus,
  Prisma, // for transaction isolation
} = require('@prisma/client');

const prisma = new PrismaClient();

// helper first, so it's in scope
function fakeIpForUid(u) {
  const hash = [...u].reduce((a, c) => a + c.charCodeAt(0), 0);
  const host = (hash % 200) + 2; // 10.8.0.2‑201
  return `10.8.0.${host}`;
}

/**
 * Register/activate one sensor.
 */
async function registerSensor({
  uid,
  publicKey = `WG_FAKE_KEY_${uid}`,
  vpnIp = fakeIpForUid(uid),
  wifiSsid,
  wifiPassEnc,           // already encrypted
  qos = 0,
  retain = false,
}) {
  const sensor = await prisma.sensor.findFirst({ where: { uid } });
  if (!sensor) throw new Error(`Sensor uid=${uid} not found`);
  if (sensor.status === SensorStatus.ACTIVE) throw new Error('Already active');

  await prisma.$transaction(async (tx) => {
    // --- 1. Allocate a unique vpnIp if caller didn't supply one ---
    if (!vpnIp) {
      // Lock table so two parallel registrations don't pick the same IP
      await tx.$executeRaw`LOCK TABLE sensor_registrations IN EXCLUSIVE MODE`;

      const last = await tx.sensorRegistration.findFirst({
        orderBy: { vpnIp: 'desc' },
      });
      const nextOctet = last
        ? parseInt(last.vpnIp.split('.').pop(), 10) + 1
        : 2; // start at .2 (reserve .1 for server)
      vpnIp = `10.8.0.${nextOctet}`;
    }

    await tx.sensorRegistration.create({
      data: { sensorId: sensor.id, publicKey, vpnIp },
    });

    await tx.mqttEndpoint.upsert({
      where: { sensorId: sensor.id },
      create: {
        sensorId: sensor.id,
        topic: `sensors/${uid}/telemetry`,
        qos,
        retain,
      },
      update: { qos, retain },
    });

    if (wifiSsid && wifiPassEnc) {
      await tx.wifiSecret.upsert({
        where: { sensorId: sensor.id },
        create: {
          sensorId: sensor.id,
          ssid: wifiSsid,
          passEnc: wifiPassEnc,
          expiresAt: new Date(Date.now() + 24 * 3600_000),
        },
        update: {
          ssid: wifiSsid,
          passEnc: wifiPassEnc,
          expiresAt: new Date(Date.now() + 24 * 3600_000),
        },
      });
    }

    await tx.sensor.update({
      where: { id: sensor.id },
      data: { status: SensorStatus.ACTIVE },
    });
  });
}

/**
 * De‑activate (un‑register) a sensor and clean up WG/MQTT rows.
 */
async function deactivateSensor(sensorId) {
  await prisma.$transaction(async (tx) => {
    // capture keys before deletion for listener to receive NOTIFY
    await tx.sensorRegistration.deleteMany({ where: { sensorId } });
    await tx.mqttEndpoint.deleteMany({ where: { sensorId } });
    await tx.wifiSecret.deleteMany({ where: { sensorId } });

    await tx.sensor.update({
      where: { id: sensorId },
      data: { status: SensorStatus.INACTIVE },
    });
  });
}

module.exports = { registerSensor, deactivateSensor };