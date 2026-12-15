const path = require('node:path');
const { spawnSync } = require('node:child_process');
const dotenv = require('../../server/node_modules/dotenv');
const mysql = require('../../server/node_modules/mysql2/promise');

const root = path.resolve(__dirname, '../..');
const serverDir = path.join(root, 'server');
dotenv.config({ path: path.join(serverDir, '.env'), quiet: true });
const dbName = process.env.DB_NAME;
const dbUser = process.env.DB_USER;
const dbPassword = process.env.DB_PASSWORD;
const rootPassword = process.env.MYSQL_ROOT_PASSWORD || 'sports_portal_root';

async function main() {
  if (dbName !== 'sports_portal_test') throw new Error('DB_NAME must be sports_portal_test for this reset script');
  if (!dbUser || !dbPassword || dbUser === 'root') throw new Error('Set dedicated test DB_USER and DB_PASSWORD in server/.env');
  const connection = await mysql.createConnection({ host: process.env.DB_HOST || '127.0.0.1', port: Number(process.env.DB_PORT || 3306), user: 'root', password: rootPassword, allowPublicKeyRetrieval: process.env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL === 'true' });
  try {
    await connection.query('DROP DATABASE IF EXISTS `sports_portal_test`');
    await connection.query('CREATE DATABASE `sports_portal_test` CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci');
    const escapedUser = mysql.escape(dbUser);
    const escapedPassword = mysql.escape(dbPassword);
    await connection.query(`CREATE USER IF NOT EXISTS ${escapedUser}@'%' IDENTIFIED BY ${escapedPassword}`);
    await connection.query(`ALTER USER ${escapedUser}@'%' IDENTIFIED BY ${escapedPassword}`);
    await connection.query(`GRANT ALL PRIVILEGES ON sports_portal_test.* TO ${escapedUser}@'%'`);
  } finally { await connection.end(); }
  const env = { ...process.env, DB_NAME: dbName, DB_USER: dbUser, DB_PASSWORD: dbPassword };
  if (!process.env.npm_execpath) throw new Error('Run the test database reset through npm run db:reset');
  for (const script of ['db:migrate', 'db:seed']) {
    const result = spawnSync(process.execPath, [process.env.npm_execpath, 'run', script], { cwd: serverDir, env, stdio: 'inherit' });
    if (result.status !== 0) throw new Error(`${script} failed while preparing the test database`);
  }
  process.stdout.write('Dedicated sports_portal_test database reset, migrated and seeded.\n');
}

main().catch((error) => { process.stderr.write(`${error.message}\n`); process.exitCode = 1; });
