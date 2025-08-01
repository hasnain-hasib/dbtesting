// prisma/tests/07-unregister-sensor.js
const {
  prisma, SensorStatus, assert, log, ensureUser,
} = require('./utils');
const { deactivateSensor } = require('../helpers/sensorLifecycle'); // adjust path

const indexArg = parseInt(process.argv[2], 10);   // optional CLI index

(async () => {
  const user = await ensureUser();

  // Get the user's sensors (ordered by UID for stable indices)
  const sensors = await prisma.sensor.findMany({
    where: { userId: user.id },
    orderBy: { uid: 'asc' },
  });

  if (sensors.length === 0) {
    console.log('ℹ User has no sensors – nothing to do.');
    await prisma.$disconnect();
    return;
  }

  // Show table
  console.table(
    sensors.map((s, i) => ({
      Index: i + 1,
      UID:   s.uid,
      Status: s.status,
    }))
  );

  // Determine which sensor to unregister
  let idx = indexArg;
  if (!idx || idx < 1 || idx > sensors.length) {
    // interactive prompt
    const readline = require('node:readline').createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    idx = await new Promise((res) =>
      readline.question(`Enter sensor index (1‑${sensors.length}) to unregister: `, (ans) => {
        readline.close(); res(parseInt(ans, 10));
      })
    );
  }

  assert(idx >= 1 && idx <= sensors.length, 'Invalid index');

  const sensor = sensors[idx - 1];
  log(` Un‑registering sensor ${sensor.uid}…`);

  await deactivateSensor(sensor.id);

  log(' Sensor set to INACTIVE and WG/MQTT records removed');
  await prisma.$disconnect();
})();