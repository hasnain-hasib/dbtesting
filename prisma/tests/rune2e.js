const { execSync } = require('node:child_process');

function run(cmd) {
  console.log(`\n▶ ${cmd}`);
  execSync(cmd, { stdio: 'inherit' });
}

run('node prisma/tests/reset.js');           // wipe DB
run('node prisma/tests/signup.js');          // create user
run('node prisma/tests/upgraderegular.js');  // plan REGULAR (quota 2)
run('node prisma/register-all.js');          // register both sensors
run('node prisma/tests/99-validate.js');     // assertions pass

console.log('\n End‑to‑end run finished OK');
