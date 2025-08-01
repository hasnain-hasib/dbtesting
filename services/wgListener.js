require('dotenv').config();
const { Client } = require('pg');
const { execSync } = require('child_process');

const pg = new Client({ connectionString: process.env.DATABASE_URL });
const WG_IFACE = process.env.WG_IFACE || 'wg0';

(async () => {
  await pg.connect();
  await pg.query('LISTEN wg_peer');
  console.log('🔊  wgListener: waiting for peer events…');

  pg.on('notification', ({ payload }) => {
    const [action, pub, ip] = payload.split(',');
    try {
      if (action === 'add') {
        console.log(`➕  Adding peer ${pub} ${ip}`);
        execSync(`wg set ${WG_IFACE} peer ${pub} allowed-ips ${ip}/32`);
      } else if (action === 'del') {
        console.log(`➖  Removing peer ${pub}`);
        execSync(`wg set ${WG_IFACE} peer ${pub} remove`);
      }
    } catch (e) {
      console.error('wgListener error:', e.stderr?.toString() || e.message);
    }
  });
})();
