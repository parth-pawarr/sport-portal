import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('./testSetup');
const { createTournament } = require('./testHelpers');
const { app, auth, makeUser, makeSport, makeTeam, makeVenue } = setup;
beforeEach(setup.beforeEachTest);
afterEach(setup.afterEachTest);
afterAll(setup.afterAllTests);

describe('tournament assignments and publishing API', () => {
  it('checks sport and duplicate assignments, reports missing requirements, publishes and locks rules', async () => {
    const admin = await makeUser();
    const coordinator = await makeUser('coordinator');
    const player = await makeUser('player');
    const viewer = await makeUser('viewer');
    const sport = await makeSport('football');
    const otherSport = await makeSport('cricket');
    const draft = await createTournament(admin, sport);
    const id = draft.body.tournament.id;
    const team = await makeTeam(sport.id);
    const wrongTeam = await makeTeam(otherSport.id);
    const mismatch = await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(admin))
      .send({ team_id: wrongTeam.id });
    const added = await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(coordinator))
      .send({ team_id: team.id, seed: 1 });
    const duplicate = await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(admin))
      .send({ team_id: team.id });
    const removedTeam = await request(app())
      .delete(`/api/v1/tournaments/${id}/teams/${team.id}`)
      .set(auth(coordinator));
    const missing = await request(app())
      .post(`/api/v1/tournaments/${id}/publish`)
      .set(auth(admin))
      .send({});
    const hiddenDraft = await request(app())
      .get(`/api/v1/tournaments/${id}`)
      .set(auth(player));
    const staffDraft = await request(app())
      .get(`/api/v1/tournaments/${id}`)
      .set(auth(coordinator));
    expect(mismatch.body.error.code).toBe('TEAM_SPORT_MISMATCH');
    expect(added.status).toBe(201);
    expect(duplicate.body.error.code).toBe('TEAM_ALREADY_IN_TOURNAMENT');
    expect(removedTeam.status).toBe(204);
    expect(missing.body.error.fields.missing).toEqual(
      expect.arrayContaining([
        'at least 2 teams',
        'at least 1 venue',
        'rules.match_duration_minutes',
      ]),
    );
    expect(hiddenDraft.status).toBe(404);
    expect(staffDraft.status).toBe(200);

    const otherTeam = await makeTeam(sport.id);
    await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(admin))
      .send({ team_id: team.id });
    await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(admin))
      .send({ team_id: otherTeam.id });
    const venue = await makeVenue();
    await request(app())
      .put(`/api/v1/tournaments/${id}/venues`)
      .set(auth(coordinator))
      .send({ venue_ids: [venue.id] });
    const readyRules = {
      ...draft.body.tournament.rules,
      match_duration_minutes: 90,
    };
    await request(app())
      .patch(`/api/v1/tournaments/${id}`)
      .set(auth(admin))
      .send({ rules: readyRules });
    const published = await request(app())
      .post(`/api/v1/tournaments/${id}/publish`)
      .set(auth(coordinator))
      .send({});
    const playerView = await request(app())
      .get(`/api/v1/tournaments/${id}`)
      .set(auth(player));
    const publishedVenueReplace = await request(app())
      .put(`/api/v1/tournaments/${id}/venues`)
      .set(auth(coordinator))
      .send({ venue_ids: [venue.id] });
    const lockedRules = await request(app())
      .patch(`/api/v1/tournaments/${id}`)
      .set(auth(admin))
      .send({ rules: readyRules });
    const draftList = await request(app())
      .get('/api/v1/tournaments?status=draft')
      .set(auth(viewer));
    const publishedDelete = await request(app())
      .delete(`/api/v1/tournaments/${id}`)
      .set(auth(admin));
    const venueDelete = await request(app())
      .delete(`/api/v1/venues/${venue.id}`)
      .set(auth(admin));
    expect(published.status).toBe(200);
    expect(playerView.status).toBe(200);
    expect(publishedVenueReplace.status).toBe(200);
    expect(lockedRules.body.error.code).toBe('TOURNAMENT_RULES_LOCKED');
    expect(draftList.body.items).toEqual([]);
    expect(publishedDelete.body.error.code).toBe('TOURNAMENT_NOT_DRAFT');
    expect(venueDelete.body.error.code).toBe('VENUE_IN_USE');
  });

  it('denies players and Coordinators write permissions and allows Admin draft deletion', async () => {
    const admin = await makeUser();
    const coordinator = await makeUser('coordinator');
    const player = await makeUser('player');
    const sport = await makeSport();
    const draft = await createTournament(admin, sport);
    const id = draft.body.tournament.id;
    const createDenied = await request(app())
      .post('/api/v1/tournaments')
      .set(auth(player))
      .send({});
    const updateDenied = await request(app())
      .patch(`/api/v1/tournaments/${id}`)
      .set(auth(player))
      .send({ name: 'Nope' });
    const addDenied = await request(app())
      .post(`/api/v1/tournaments/${id}/teams`)
      .set(auth(player))
      .send({ team_id: 1 });
    const removeDenied = await request(app())
      .delete(`/api/v1/tournaments/${id}/teams/1`)
      .set(auth(player));
    const venueDenied = await request(app())
      .put(`/api/v1/tournaments/${id}/venues`)
      .set(auth(player))
      .send({ venue_ids: [] });
    const publishDenied = await request(app())
      .post(`/api/v1/tournaments/${id}/publish`)
      .set(auth(player))
      .send({});
    const deleteDenied = await request(app())
      .delete(`/api/v1/tournaments/${id}`)
      .set(auth(player));
    const coordinatorDelete = await request(app())
      .delete(`/api/v1/tournaments/${id}`)
      .set(auth(coordinator));
    const deleted = await request(app())
      .delete(`/api/v1/tournaments/${id}`)
      .set(auth(admin));
    expect([
      createDenied.status,
      updateDenied.status,
      addDenied.status,
      removeDenied.status,
      venueDenied.status,
      publishDenied.status,
      deleteDenied.status,
    ]).toEqual([403, 403, 403, 403, 403, 403, 403]);
    expect(coordinatorDelete.status).toBe(403);
    expect(deleted.status).toBe(204);
  });
});
