const {
  sequelize,
  Announcement,
  AuditLog,
  EmailLog,
  Notification,
  Player,
  TeamMember,
  Tournament,
  TournamentTeam,
  User,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { sendEmail } = require('./emailService');

async function resolveRecipients(tournamentId, transaction) {
  if (!tournamentId) {
    return User.findAll({
      where: { status: 'active' },
      attributes: ['id', 'email'],
      transaction,
    });
  }
  const entries = await TournamentTeam.findAll({
    where: { tournament_id: tournamentId },
    attributes: ['team_id'],
    transaction,
  });
  const teamIds = entries.map((row) => row.team_id);
  if (!teamIds.length) return [];
  const members = await TeamMember.findAll({
    where: { team_id: teamIds },
    attributes: ['player_id'],
    transaction,
  });
  const playerIds = [...new Set(members.map((row) => row.player_id))];
  if (!playerIds.length) return [];
  const players = await Player.findAll({
    where: { id: playerIds },
    attributes: ['user_id'],
    transaction,
  });
  const userIds = [...new Set(players.map((row) => row.user_id))];
  if (!userIds.length) return [];
  return User.findAll({
    where: { id: userIds, status: 'active' },
    attributes: ['id', 'email'],
    transaction,
  });
}

async function createAnnouncement(body, userId) {
  const { announcement, recipients } = await sequelize.transaction(
    async (transaction) => {
      if (body.tournament_id) {
        const tournament = await Tournament.findByPk(body.tournament_id, {
          attributes: ['id'],
          transaction,
        });
        if (!tournament) {
          throw new AppError(
            404,
            'TOURNAMENT_NOT_FOUND',
            'Tournament not found',
          );
        }
      }
      const created = await Announcement.create(
        {
          tournament_id: body.tournament_id ?? null,
          title: body.title,
          body: body.body,
          created_by: userId,
        },
        { transaction },
      );
      const targets = await resolveRecipients(body.tournament_id, transaction);
      if (targets.length) {
        await Notification.bulkCreate(
          targets.map((user) => ({
            user_id: user.id,
            announcement_id: created.id,
            message: body.title,
          })),
          { transaction },
        );
      }
      await AuditLog.create(
        {
          user_id: userId,
          action: 'announcement.create',
          entity: 'announcement',
          entity_id: created.id,
          old_value: null,
          new_value: {
            tournament_id: created.tournament_id,
            title: created.title,
            recipient_count: targets.length,
          },
        },
        { transaction },
      );
      return {
        announcement: created.get({ plain: true }),
        recipients: targets.map((user) => user.get({ plain: true })),
      };
    },
  );

  if (body.send_email !== false) {
    for (const user of recipients) {
      await sendEmail({
        userId: user.id,
        toEmail: user.email,
        subject: body.title,
        body: body.body,
      });
    }
  }

  return { announcement, recipient_count: recipients.length };
}

async function listAnnouncements(query) {
  const where = {};
  if (query.tournament_id) where.tournament_id = query.tournament_id;
  const rows = await Announcement.findAll({
    where,
    include: [
      { model: Tournament, as: 'tournament', attributes: ['id', 'name'] },
      { model: User, as: 'author', attributes: ['id', 'name'] },
    ],
    order: [['id', 'DESC']],
    limit: query.limit,
  });
  return rows.map((row) => row.get({ plain: true }));
}

async function listMyNotifications(userId) {
  const rows = await Notification.findAll({
    where: { user_id: userId },
    include: [
      {
        model: Announcement,
        as: 'announcement',
        attributes: ['id', 'title', 'body', 'tournament_id'],
      },
    ],
    order: [['id', 'DESC']],
    limit: 50,
  });
  return rows.map((row) => row.get({ plain: true }));
}

async function markNotificationRead(id, userId) {
  const row = await Notification.findOne({ where: { id, user_id: userId } });
  if (!row) {
    throw new AppError(404, 'NOTIFICATION_NOT_FOUND', 'Notification not found');
  }
  if (!row.read_at) {
    await row.update({ read_at: new Date() });
  }
  return row.get({ plain: true });
}

async function listEmailLog(query) {
  const rows = await EmailLog.findAll({
    order: [['id', 'DESC']],
    limit: query.limit,
  });
  return rows.map((row) => row.get({ plain: true }));
}

module.exports = {
  createAnnouncement,
  listAnnouncements,
  listEmailLog,
  listMyNotifications,
  markNotificationRead,
};
