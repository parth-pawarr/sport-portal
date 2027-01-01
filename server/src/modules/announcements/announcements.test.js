import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';

const helpers = require('../matches/testHelpers');
const { app, auth, makeUser, createMatch } = helpers;
const {
  Announcement,
  AuditLog,
  EmailLog,
  Notification,
  Player,
  TeamMember,
  TournamentTeam,
} = require('../../db/models');
const { sendEmail } = require('./emailService');

beforeEach(helpers.beforeEachTest);
afterEach(async () => {
  await EmailLog.destroy({ where: {} });
  await Notification.destroy({ where: {} });
  await AuditLog.destroy({ where: { entity: 'announcement' } });
  await Announcement.destroy({ where: {} });
  await helpers.cleanupMatches();
});
afterAll(helpers.afterAllTests);

describe('announcements and notifications API', () => {
  it('creates a tournament announcement, notifies entered players, logs email, and marks read', async () => {
    const admin = await makeUser();
    const playerUser = await makeUser('player');
    const player = await Player.create({
      user_id: playerUser.id,
      enrollment_no: `ANN-${Date.now()}`,
      department: 'Computer',
      year: 3,
      phone: '9876543210',
    });
    const { home, tournament } = await createMatch(admin, 'football');
    await TournamentTeam.create({
      tournament_id: tournament.id,
      team_id: home.id,
      sport_id: tournament.sport_id,
    });
    await TeamMember.create({
      team_id: home.id,
      player_id: player.id,
      sport_id: tournament.sport_id,
    });

    const created = await request(app())
      .post('/api/v1/announcements')
      .set(auth(admin))
      .send({
        tournament_id: tournament.id,
        title: 'Match rescheduled',
        body: 'Opening match moved to 10:00 AM.',
      });
    expect(created.status).toBe(201);
    expect(created.body.recipient_count).toBe(1);

    const list = await request(app())
      .get(`/api/v1/announcements?tournament_id=${tournament.id}`)
      .set(auth(playerUser));
    expect(list.status).toBe(200);
    expect(list.body.announcements[0].title).toBe('Match rescheduled');

    const inbox = await request(app())
      .get('/api/v1/announcements/notifications/me')
      .set(auth(playerUser));
    expect(inbox.status).toBe(200);
    expect(inbox.body.notifications).toHaveLength(1);
    const notifId = inbox.body.notifications[0].id;

    const read = await request(app())
      .patch(`/api/v1/announcements/notifications/${notifId}/read`)
      .set(auth(playerUser));
    expect(read.status).toBe(200);
    expect(read.body.notification.read_at).toBeTruthy();

    const emailLog = await request(app())
      .get('/api/v1/announcements/email-log')
      .set(auth(admin));
    expect(emailLog.status).toBe(200);
    expect(emailLog.body.emails).toHaveLength(1);
    expect(emailLog.body.emails[0].status).toBe('skipped');
  });

  it('enforces validation and role checks', async () => {
    const coordinator = await makeUser('coordinator');
    const player = await makeUser('player');

    expect((await request(app()).get('/api/v1/announcements')).status).toBe(
      401,
    );
    expect(
      (
        await request(app())
          .post('/api/v1/announcements')
          .set(auth(player))
          .send({ title: 'Hello', body: 'World update' })
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .get('/api/v1/announcements/email-log')
          .set(auth(coordinator))
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app())
          .post('/api/v1/announcements')
          .set(auth(coordinator))
          .send({ title: 'A', body: 'no' })
      ).status,
    ).toBe(400);
  });

  it('records failed emails in email_log without throwing', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () => ({ ok: false, status: 500 });
    try {
      const row = await sendEmail({
        toEmail: 'fail@example.test',
        subject: 'Failure test',
        body: 'Should log failure',
        env: { BREVO_API_KEY: 'test-key', MAIL_FROM: 'noreply@example.test' },
      });
      expect(row.status).toBe('failed');
      expect(row.error).toContain('HTTP 500');
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});
