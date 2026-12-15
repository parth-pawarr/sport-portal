const { test, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const path = require('node:path');
const { setTimeout: delay } = require('node:timers/promises');

const viewports = [
  { name: 'phone', width: 390, height: 844 },
  { name: 'tablet', width: 768, height: 1024 },
  { name: 'desktop', width: 1440, height: 900 },
];
const serverDir = path.resolve(__dirname, '../../server');
require('../../server/node_modules/dotenv').config({ path: path.join(serverDir, '.env'), quiet: true });
let apiProcess; let apiLog = '';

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
      PORT: '33307', CLIENT_ORIGIN: 'http://127.0.0.1:5173',
      DB_NAME: 'sports_portal_test', DB_USER: process.env.DB_USER || 'portal_test',
      DB_PASSWORD: process.env.DB_PASSWORD || 'PortalTestOnly123!',
      DB_ALLOW_PUBLIC_KEY_RETRIEVAL: 'true',
      JWT_SECRET: 'playwright-test-secret-at-least-32-characters',
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  apiProcess.stdout.on('data', (chunk) => { apiLog += chunk.toString(); });
  apiProcess.stderr.on('data', (chunk) => { apiLog += chunk.toString(); });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (apiProcess.exitCode !== null) throw new Error(`API process exited: ${apiLog}`);
    if (apiLog.includes('API listening on port 33307')) {
      try {
        if ((await fetch('http://127.0.0.1:33307/health')).ok) return;
      } catch { /* API is starting. */ }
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

for (const viewport of viewports) {
  test(`Phase 1 flow works at ${viewport.name} width`, async ({ browser, baseURL }) => {
    const context = await browser.newContext({ viewport });
    await isolateApi(context);
    const adminPage = await context.newPage();
    const suffix = `${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const playerName = `E2E Player ${suffix}`;
    const playerEmail = `e2e-${suffix}@example.test`;
    const teamName = `E2E Falcons ${suffix}`;
    const venueName = `E2E Ground ${suffix}`;
    const tournamentName = `E2E Cup ${suffix}`;

    await adminPage.goto(`${baseURL}/login`);
    await adminPage.getByLabel('Email').fill(process.env.DEMO_ADMIN_EMAIL || 'admin@test.com');
    await adminPage.getByLabel('Password').fill(process.env.DEMO_ADMIN_PASSWORD || 'LocalTestAdmin123!');
    await adminPage.getByRole('button', { name: 'Sign in' }).click();
    await expect(adminPage).toHaveURL(/dashboard\/admin/);
    const adminToken = await adminPage.evaluate(() => JSON.parse(localStorage.getItem('sports-portal-auth')).token);

    const playerContext = await browser.newContext({ viewport });
    await isolateApi(playerContext);
    const playerPage = await playerContext.newPage();
    await playerPage.goto(`${baseURL}/register`);
    await playerPage.getByLabel('Full name').fill(playerName);
    await playerPage.getByLabel('Email').fill(playerEmail);
    await playerPage.getByLabel('Password').fill('PlayerTestPass123!');
    await playerPage.getByRole('button', { name: 'Create player account' }).click();
    await expect(playerPage).toHaveURL(/login/);
    await playerPage.getByLabel('Email').fill(playerEmail);
    await playerPage.getByLabel('Password').fill('PlayerTestPass123!');
    await playerPage.getByRole('button', { name: 'Sign in' }).click();
    await expect(playerPage).toHaveURL(/dashboard\/player/);
    const playerToken = await playerPage.evaluate(() => JSON.parse(localStorage.getItem('sports-portal-auth')).token);
    await playerPage.goto(`${baseURL}/players/me`);
    await playerPage.getByLabel('Enrollment number').fill(`EN-${suffix}`);
    await playerPage.getByLabel('Department').fill('E2E Testing');
    await playerPage.getByLabel('Year (1 to 6)').fill('2');
    await playerPage.getByLabel('Phone (10 to 15 digits)').fill('9876543210');
    await playerPage.getByRole('button', { name: 'Create profile' }).click();
    await expect(playerPage.getByText('Profile saved.')).toBeVisible();
    const preferenceSelect = playerPage.getByLabel('Choose one or more active sports');
    await expect(preferenceSelect).toBeVisible();
    await preferenceSelect.selectOption({ label: 'Football' });
    await playerPage.getByRole('button', { name: 'Save preferences' }).click();
    await expect(playerPage.getByText('Sport preferences saved.')).toBeVisible();

    await adminPage.goto(`${baseURL}/teams`);
    await adminPage.getByLabel('Team name').fill(teamName);
    await adminPage.getByLabel('Sport', { exact: true }).selectOption({ label: 'Football' });
    await adminPage.getByRole('button', { name: 'Create team' }).click();
    await expect(adminPage.getByRole('link', { name: teamName })).toBeVisible();
    await adminPage.getByRole('link', { name: teamName }).click();
    await adminPage.getByLabel('Search player by name or enrollment number').fill(playerName);
    await adminPage.getByRole('button', { name: 'Search' }).click();
    await adminPage.getByRole('button', { name: 'Add', exact: true }).click();
    await expect(adminPage.getByText(new RegExp(playerName))).toBeVisible();
    await adminPage.goto(`${baseURL}/teams`);
    const secondTeam = `${teamName} Reserve`;
    await adminPage.getByLabel('Team name').fill(secondTeam);
    await adminPage.getByLabel('Sport', { exact: true }).selectOption({ label: 'Football' });
    await adminPage.getByRole('button', { name: 'Create team' }).click();
    await expect(adminPage.getByRole('link', { name: secondTeam })).toBeVisible();

    await adminPage.goto(`${baseURL}/venues`);
    await adminPage.getByLabel('Venue name').fill(venueName);
    await adminPage.getByLabel('Location (optional)').fill('E2E Campus');
    await adminPage.getByRole('button', { name: 'Add venue' }).click();
    await expect(adminPage.getByText(venueName)).toBeVisible();

    await adminPage.goto(`${baseURL}/tournaments`);
    await adminPage.getByRole('link', { name: 'Create tournament' }).click();
    await adminPage.getByLabel('Tournament name').fill(tournamentName);
    await adminPage.getByLabel('Sport', { exact: true }).selectOption({ label: 'Football' });
    await adminPage.getByLabel('Start date').fill('2027-05-10');
    await adminPage.getByLabel('End date').fill('2027-05-12');
    await expect(adminPage.getByLabel('Match duration (minutes)')).toBeVisible();
    await adminPage.getByLabel('Match duration (minutes)').fill('90');
    await adminPage.getByRole('button', { name: 'Create draft' }).click();
    await expect(adminPage.getByRole('heading', { name: tournamentName })).toBeVisible();
    const teamSelect = adminPage.getByLabel(`Add team of Football`);
    await teamSelect.selectOption({ label: teamName });
    await adminPage.getByRole('button', { name: 'Add team' }).click();
    await expect(adminPage.getByText(teamName, { exact: true })).toBeVisible();
    await teamSelect.selectOption({ label: secondTeam });
    await adminPage.getByRole('button', { name: 'Add team' }).click();
    await adminPage.getByLabel(new RegExp(`${venueName}.*ground`, 'i')).check();
    await adminPage.getByRole('button', { name: 'Save venues' }).click();
    await adminPage.getByRole('button', { name: 'Publish' }).click();
    await expect(adminPage.getByText('published', { exact: false })).toBeVisible();

    const visitorContext = await browser.newContext({ viewport });
    await isolateApi(visitorContext);
    const visitor = await visitorContext.newPage();
    await visitor.goto(`${baseURL}/`);
    await expect(visitor.getByRole('heading', { name: 'Latest tournaments' })).toBeVisible();
    await expect(visitor.getByRole('link', { name: tournamentName })).toBeVisible();
    await visitor.getByRole('link', { name: tournamentName }).click();
    await expect(visitor.getByRole('heading', { name: tournamentName })).toBeVisible();
    await expect(visitor.getByText(teamName, { exact: true })).toBeVisible();
    expect(apiLog).not.toContain('LocalTestAdmin123!');
    expect(apiLog).not.toContain('PlayerTestPass123!');
    expect(apiLog).not.toContain(adminToken);
    expect(apiLog).not.toContain(playerToken);
    expect(await visitor.evaluate(() => localStorage.getItem('sports-portal-auth'))).toBeNull();
    await visitorContext.close();
    await playerContext.close();
    await context.close();
  });
}
