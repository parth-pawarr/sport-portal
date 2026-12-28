const { Op } = require('sequelize');
const { Team, TeamMember } = require('../models');
const { SPORTS, TEAM_SIZE } = require('./names');

async function createTeams(
  { departments, extraTeams, byDeptSport, sportMap },
  transaction,
) {
  const counts = { created: 0, skipped: 0 };
  const memberCounts = { created: 0, skipped: 0 };
  const skipped = [];
  const teams = Object.fromEntries(SPORTS.map((sport) => [sport, []]));
  const seededPlayerIds = new Set(
    [...byDeptSport.values()].flat().map((player) => String(player.id)),
  );
  for (const [departmentIndex, department] of departments.entries()) {
    for (const type of SPORTS) {
      const roster = byDeptSport.get(`${department}:${type}`) ?? [];
      const size = TEAM_SIZE[type];
      const divisions = [
        {
          name: `SEED ${department} ${sportMap[type].name} XI`,
          players: roster.slice(0, size),
        },
      ];
      if (type === 'football' && departmentIndex < extraTeams)
        divisions.push({
          name: `SEED ${department} Football B`,
          players: roster.slice(size, size * 2),
        });
      for (const division of divisions) {
        if (division.players.length < size) {
          counts.skipped++;
          skipped.push(
            `${division.name}: needs ${size}, found ${division.players.length}`,
          );
          continue;
        }
        const desired = division.players.map((player) => player.id);
        let team = await Team.findOne({
          where: { name: division.name, sport_id: sportMap[type].id },
          transaction,
        });
        let created = false;
        if (!team) {
          team = await Team.create(
            {
              name: division.name,
              sport_id: sportMap[type].id,
              captain_player_id: desired[0],
            },
            { transaction },
          );
          created = true;
        }
        const members = await TeamMember.findAll({
          where: { team_id: team.id },
          transaction,
        });
        const memberIds = members.map((row) => String(row.player_id));
        const desiredIds = new Set(desired.map(String));
        const owned =
          created ||
          (seededPlayerIds.has(String(team.captain_player_id)) &&
            memberIds.every((id) => desiredIds.has(id)));
        if (!owned) {
          counts.skipped++;
          memberCounts.skipped += members.length;
          skipped.push(
            `${division.name}: an unmarked team with this name already exists`,
          );
          continue;
        }
        const existingIds = new Set(memberIds);
        const missing = desired.filter((id) => !existingIds.has(String(id)));
        if (missing.length)
          await TeamMember.bulkCreate(
            missing.map((player_id) => ({
              team_id: team.id,
              player_id,
              sport_id: sportMap[type].id,
            })),
            { transaction },
          );
        memberCounts.created += missing.length;
        memberCounts.skipped += desired.length - missing.length;
        counts[created ? 'created' : 'skipped']++;
        teams[type].push({ team, department, members: desired });
      }
    }
  }
  return { counts, memberCounts, skipped, teams };
}

async function getSeedTeamMembers(teamIds, transaction) {
  if (!teamIds.length) return [];
  return TeamMember.findAll({
    where: { team_id: { [Op.in]: teamIds } },
    transaction,
  });
}

module.exports = { createTeams, getSeedTeamMembers };
