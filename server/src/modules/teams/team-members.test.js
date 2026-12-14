import request from 'supertest';
import { afterAll, afterEach, beforeEach, describe, expect, it } from 'vitest';
const setup = require('./testSetup');
const { app, auth, createTeam, makeSport, makeUser, Player, Team, TeamMember } =
  setup;
beforeEach(setup.beforeEachTest);
afterEach(setup.afterEachTest);
afterAll(setup.afterAllTests);

describe('team membership API', () => {
  it('requires a profile and active account, prevents duplicate sport assignments, and clears removed captains', async () => {
    const admin = await makeUser('admin', 'active', false);
    const player = await makeUser();
    const inactive = await makeUser('player', 'inactive');
    const sport = await makeSport(`T104 members ${Date.now()}`);
    const team = (
      await createTeam(admin, {
        name: `T104 A ${Date.now()}`,
        sport_id: sport.id,
      })
    ).body.team;
    const second = (
      await createTeam(admin, {
        name: `T104 B ${Date.now()}`,
        sport_id: sport.id,
      })
    ).body.team;
    const playerId = (await Player.findOne({ where: { user_id: player.id } }))
      .id;
    const inactiveId = (
      await Player.findOne({ where: { user_id: inactive.id } })
    ).id;
    const noProfile = await request(app())
      .post(`/api/v1/teams/${team.id}/members`)
      .set(auth(admin))
      .send({ player_id: 999999999 });
    const add = await request(app())
      .post(`/api/v1/teams/${team.id}/members`)
      .set(auth(admin))
      .send({ player_id: playerId });
    const secondAdd = await request(app())
      .post(`/api/v1/teams/${second.id}/members`)
      .set(auth(admin))
      .send({ player_id: playerId });
    const inactiveAdd = await request(app())
      .post(`/api/v1/teams/${second.id}/members`)
      .set(auth(admin))
      .send({ player_id: inactiveId });
    const notMember = await request(app())
      .patch(`/api/v1/teams/${team.id}/captain`)
      .set(auth(admin))
      .send({ player_id: inactiveId });
    const captain = await request(app())
      .patch(`/api/v1/teams/${team.id}/captain`)
      .set(auth(admin))
      .send({ player_id: playerId });
    const remove = await request(app())
      .delete(`/api/v1/teams/${team.id}/members/${playerId}`)
      .set(auth(admin));
    const deniedAdd = await request(app())
      .post(`/api/v1/teams/${team.id}/members`)
      .set(auth(player))
      .send({ player_id: playerId });
    const deniedCaptain = await request(app())
      .patch(`/api/v1/teams/${team.id}/captain`)
      .set(auth(player))
      .send({ player_id: playerId });
    expect(noProfile.body.error.code).toBe('PLAYER_PROFILE_NOT_FOUND');
    expect(add.status).toBe(201);
    expect(secondAdd.body.error.code).toBe('PLAYER_ALREADY_IN_TEAM');
    expect(inactiveAdd.body.error.code).toBe('PLAYER_INACTIVE');
    expect(notMember.body.error.code).toBe('CAPTAIN_NOT_MEMBER');
    expect(captain.body.team.captain_player_id).toBe(playerId);
    expect(remove.status).toBe(204);
    expect(deniedAdd.status).toBe(403);
    expect(deniedCaptain.status).toBe(403);
    expect((await Team.findByPk(team.id)).captain_player_id).toBeNull();
  });

  it('locks a sport with members, applies role privacy, returns my teams and deletes memberships', async () => {
    const admin = await makeUser('admin', 'active', false);
    const coordinator = await makeUser('coordinator', 'active', false);
    const player = await makeUser();
    const viewer = await makeUser('viewer', 'active', false);
    const sport = await makeSport(`T104 detail ${Date.now()}`);
    const otherSport = await makeSport(`T104 detail B ${Date.now()}`);
    const team = (
      await createTeam(admin, {
        name: `T104 Detail ${Date.now()}`,
        sport_id: sport.id,
      })
    ).body.team;
    const playerId = (await Player.findOne({ where: { user_id: player.id } }))
      .id;
    await request(app())
      .post(`/api/v1/teams/${team.id}/members`)
      .set(auth(admin))
      .send({ player_id: playerId });
    const locked = await request(app())
      .patch(`/api/v1/teams/${team.id}`)
      .set(auth(admin))
      .send({ sport_id: otherSport.id });
    const details = await Promise.all(
      [admin, coordinator, player, viewer].map((user) =>
        request(app()).get(`/api/v1/teams/${team.id}`).set(auth(user)),
      ),
    );
    const myTeams = await request(app())
      .get('/api/v1/players/me/teams')
      .set(auth(player));
    const removed = await request(app())
      .delete(`/api/v1/teams/${team.id}`)
      .set(auth(admin));
    expect(locked.body.error.code).toBe('TEAM_SPORT_LOCKED');
    expect(details[0].body.team.members[0]).toHaveProperty('enrollment_no');
    expect(details[1].body.team.members[0]).toHaveProperty('enrollment_no');
    expect(details[2].body.team.members[0]).not.toHaveProperty('enrollment_no');
    expect(details[3].body.team.members[0]).not.toHaveProperty('enrollment_no');
    for (const response of details) {
      expect(response.body.team.members[0]).not.toHaveProperty('email');
      expect(response.body.team.members[0]).not.toHaveProperty('phone');
    }
    expect(myTeams.body.teams).toHaveLength(1);
    expect(removed.status).toBe(204);
    expect(await TeamMember.count({ where: { team_id: team.id } })).toBe(0);
  });
});
