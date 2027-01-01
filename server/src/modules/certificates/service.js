const {
  sequelize,
  AuditLog,
  Certificate,
  Player,
  Tournament,
  User,
} = require('../../db/models');
const { AppError } = require('../../middleware/AppError');
const { renderCertificatePdf } = require('./pdf');

const certInclude = [
  {
    model: Player,
    as: 'player',
    attributes: ['id', 'user_id', 'department'],
    include: [{ model: User, as: 'user', attributes: ['name'] }],
  },
  { model: Tournament, as: 'tournament', attributes: ['id', 'name'] },
];

function serialize(row) {
  const plain = row.get({ plain: true });
  return {
    id: plain.id,
    certificate_no: plain.certificate_no,
    player_id: plain.player_id,
    player_name: plain.player?.user?.name ?? null,
    tournament_id: plain.tournament_id,
    tournament_name: plain.tournament?.name ?? null,
    type: plain.type,
    created_at: plain.created_at ?? plain.createdAt,
  };
}

async function issue(body, userId) {
  return sequelize.transaction(async (transaction) => {
    const player = await Player.findByPk(body.player_id, { transaction });
    if (!player) {
      throw new AppError(404, 'PLAYER_NOT_FOUND', 'Player not found');
    }
    const tournament = await Tournament.findByPk(body.tournament_id, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!tournament) {
      throw new AppError(404, 'TOURNAMENT_NOT_FOUND', 'Tournament not found');
    }
    const existing = await Certificate.findOne({
      where: {
        player_id: body.player_id,
        tournament_id: body.tournament_id,
        type: body.type,
      },
      transaction,
    });
    if (existing) {
      throw new AppError(
        409,
        'CERTIFICATE_EXISTS',
        'This certificate has already been issued',
      );
    }
    const count = await Certificate.count({
      where: { tournament_id: body.tournament_id },
      transaction,
    });
    const prefix = body.type.toUpperCase();
    const certificateNo = `KKW-T${body.tournament_id}-${prefix}-${String(count + 1).padStart(4, '0')}`;
    const created = await Certificate.create(
      {
        certificate_no: certificateNo,
        player_id: body.player_id,
        tournament_id: body.tournament_id,
        type: body.type,
        issued_by: userId,
      },
      { transaction },
    );
    await AuditLog.create(
      {
        user_id: userId,
        action: 'certificate.issue',
        entity: 'certificate',
        entity_id: created.id,
        old_value: null,
        new_value: {
          certificate_no: certificateNo,
          player_id: body.player_id,
          tournament_id: body.tournament_id,
          type: body.type,
        },
      },
      { transaction },
    );
    const full = await Certificate.findByPk(created.id, {
      include: certInclude,
      transaction,
    });
    return serialize(full);
  });
}

async function list(query, user) {
  const where = {};
  if (query.tournament_id) where.tournament_id = query.tournament_id;
  if (user.role === 'admin') {
    if (query.player_id) where.player_id = query.player_id;
  } else {
    const player = await Player.findOne({ where: { user_id: user.id } });
    if (!player) return [];
    where.player_id = player.id;
  }
  const rows = await Certificate.findAll({
    where,
    include: certInclude,
    order: [['id', 'DESC']],
  });
  return rows.map(serialize);
}

async function getPdf(id, user) {
  const row = await Certificate.findByPk(id, { include: certInclude });
  if (!row) {
    throw new AppError(404, 'CERTIFICATE_NOT_FOUND', 'Certificate not found');
  }
  if (
    user.role !== 'admin' &&
    String(row.player?.user_id) !== String(user.id)
  ) {
    throw new AppError(
      403,
      'FORBIDDEN',
      'You do not have permission to download this certificate',
    );
  }
  const cert = serialize(row);
  const buffer = await renderCertificatePdf(cert);
  return { cert, buffer };
}

module.exports = { getPdf, issue, list };
