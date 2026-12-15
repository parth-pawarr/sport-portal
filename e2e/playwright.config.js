const { existsSync } = require('node:fs');
const path = require('node:path');
const { defineConfig } = require('@playwright/test');

const root = path.resolve(__dirname, '..');
const testEnv = {
  ...process.env,
  PORT: '33307',
  VITE_API_URL: 'http://127.0.0.1:33307/api/v1',
  CLIENT_ORIGIN: 'http://127.0.0.1:5173',
  DB_NAME: 'sports_portal_test',
  DB_USER: process.env.DB_USER || 'portal_test',
  DB_PASSWORD: process.env.DB_PASSWORD || 'PortalTestOnly123!',
  JWT_SECRET: 'playwright-test-secret-at-least-32-characters',
  DEMO_ADMIN_EMAIL: process.env.DEMO_ADMIN_EMAIL || 'admin@test.com',
  DEMO_ADMIN_PASSWORD: process.env.DEMO_ADMIN_PASSWORD || 'LocalTestAdmin123!',
};
const projects = [
  { name: 'chromium', use: { browserName: 'chromium' } },
  { name: 'firefox', use: { browserName: 'firefox' } },
];
const edgePaths = [
  process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Microsoft/Edge/Application/msedge.exe'),
  process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Microsoft/Edge/Application/msedge.exe'),
].filter(Boolean);
if (edgePaths.some(existsSync)) projects.push({ name: 'edge', use: { browserName: 'chromium', channel: 'msedge' } });

module.exports = defineConfig({
  testDir: './tests',
  timeout: 120_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: { baseURL: 'http://127.0.0.1:5173', trace: 'retain-on-failure' },
  projects,
  webServer: [{ command: 'npm --prefix ../client run dev -- --host 127.0.0.1 --port 5173 --strictPort', url: 'http://127.0.0.1:5173', reuseExistingServer: false, timeout: 120_000, env: testEnv }],
});
