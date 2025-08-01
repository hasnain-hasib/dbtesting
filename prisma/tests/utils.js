// prisma/tests/_utils.js
const {
  PrismaClient,
  Plan,
  SensorStatus,
  PaymentStatus,
} = require('@prisma/client');

const prisma = new PrismaClient();
const CYAN = '\x1b[36m', RESET = '\x1b[0m';
const assert = (cond, msg) => { if (!cond) throw new Error(msg); };

const quotas = { HOBBY: 1, REGULAR: 2, PRO: 3 };

async function ensureUser() {
  return prisma.user.upsert({
    where:  { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name:  'Demo Tester',
      googleId: 'google‑auto‑created',
    },
  });
}

module.exports = {
  prisma,
  Plan,
  SensorStatus,
  PaymentStatus,
  quotas,
  assert,
  log: (msg) => console.log(`${CYAN}${msg}${RESET}`),
  ensureUser,
};
