const { test } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const serverDir = path.resolve(__dirname, '../../server');
require('../../server/node_modules/dotenv').config({
  path: path.join(serverDir, '.env'),
  quiet: true,
});
let apiProcess;
let apiLog = '';

async function isolateApi(context) {
  await context.route('**/api/v1/**', (route) => {
    const { origin } = new URL(route.request().url());
    return origin === 'http://127.0.0.1:33307'
      ? route.continue()
      : route.abort('blockedbyclient');
  });
}

test.beforeEach(async () => {
  apiLog = '';
  apiProcess = spawn(process.execPath, ['src/server.js'], {
    cwd: serverDir,
    env: {
      ...process.env,
      PORT: '33307',
      CLIENT_ORIGIN: 'http://127.0.0.1:5173',
      DB_NAME: 'sports_portal_test',
      DB_USER: process.env.DB_USER || 'portal_test',
      DB_PASSWORD: process.env.DB_PASSWORD || 'PortalTestOnly123!',
      DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
      JWT_SECRET: 'playwright-test-secret-at-least-32-characters',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  apiProcess.stdout.on('data', (chunk) => {
    apiLog += chunk.toString();
  });
  apiProcess.stderr.on('data', (chunk) => {
    apiLog += chunk.toString();
  });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (apiProcess.exitCode !== null)
      throw new Error(`API process exited: ${apiLog}`);
    if (apiLog.includes('API listening on port 33307')) {
      try {
        if ((await fetch('http://127.0.0.1:33307/health')).ok) return;
      } catch {
        /* API is starting. */
      }
    }
    await delay(500);
  }
  throw new Error(`API did not become ready: ${apiLog}`);
});

test.afterEach(async () => {
  if (!apiProcess || apiProcess.exitCode !== null) return;
  apiProcess.kill();
  await Promise.race([once(apiProcess, 'exit'), delay(5000)]);
});

module.exports = { isolateApi, getApiLog: () => apiLog };
