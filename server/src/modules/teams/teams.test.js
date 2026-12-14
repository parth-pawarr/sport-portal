import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('./testSetup');
const { app, auth, createTeam, makeSport, makeUser } = setup;
beforeEach(setup.beforeEachTest);
afterEach(setup.afterEachTest);
afterAll(setup.afterAllTests);

describe('teams listing and creation API', () => {
  it('creates teams, scopes duplicate names per sport, searches, filters, and restricts writes', async () => {
    const admin = await makeUser('admin', 'active', false);
    const coordinator = await makeUser('coordinator', 'active', false);
    const player = await makeUser();
    const oneSport = await makeSport(`T104 sport A ${Date.now()}`);
    const otherSport = await makeSport(`T104 sport B ${Date.now()}`);
    const values = { name: `T104 Eagles ${Date.now()}`, sport_id: oneSport.id };
    const created = await createTeam(admin, values);
    const duplicate = await createTeam(admin, values);
    const other = await createTeam(admin, {
      ...values,
      sport_id: otherSport.id,
    });
    const filtered = await request(app())
      .get(`/api/v1/teams?sport_id=${oneSport.id}&search=Eagles&page=1&limit=1`)
      .set(auth(player));
    const denied = await request(app())
      .post('/api/v1/teams')
      .set(auth(player))
      .send(values);
    const deniedUpdate = await request(app())
      .patch(`/api/v1/teams/${created.body.team.id}`)
      .set(auth(player))
      .send({ name: 'Forbidden edit' });
    const deniedDelete = await request(app())
      .delete(`/api/v1/teams/${created.body.team.id}`)
      .set(auth(player));
    const coordinatorDelete = await request(app())
      .delete(`/api/v1/teams/${created.body.team.id}`)
      .set(auth(coordinator));
    const deniedAdd = await request(app())
      .post(`/api/v1/teams/${created.body.team.id}/members`)
      .set(auth(player))
      .send({ player_id: 999999999 });
    const deniedRemove = await request(app())
      .delete(`/api/v1/teams/${created.body.team.id}/members/999999999`)
      .set(auth(player));
    const deniedCaptain = await request(app())
      .patch(`/api/v1/teams/${created.body.team.id}/captain`)
      .set(auth(player))
      .send({ player_id: 999999999 });
    const noToken = await request(app()).get('/api/v1/teams');
    expect(created.status).toBe(201);
    expect(duplicate.body.error.code).toBe('TEAM_NAME_TAKEN');
    expect(other.status).toBe(201);
    expect(filtered.body).toMatchObject({ page: 1, limit: 1, total: 1 });
    expect(denied.status).toBe(403);
    expect(deniedUpdate.status).toBe(403);
    expect(deniedDelete.status).toBe(403);
    expect(coordinatorDelete.status).toBe(403);
    expect(deniedAdd.status).toBe(403);
    expect(deniedRemove.status).toBe(403);
    expect(deniedCaptain.status).toBe(403);
    expect(noToken.status).toBe(401);
  });
});
