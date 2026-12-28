const { Op } = require('sequelize');
const { Venue } = require('../models');

const SEED_NOTE = 'Created by db:seed:demo';
const VENUE_ROWS = [
  { name: 'SEED Main Ground', type: 'ground', location: 'North campus' },
  { name: 'SEED Practice Field', type: 'ground', location: 'East campus' },
  { name: 'SEED Indoor Hall', type: 'court', location: 'Sports complex' },
  { name: 'SEED Court 1', type: 'court', location: 'Sports complex' },
  { name: 'SEED Court 2', type: 'court', location: 'Sports complex' },
];

async function createVenues(transaction) {
  const venues = [];
  const counts = { created: 0, skipped: 0 };
  for (const row of VENUE_ROWS) {
    const [venue, created] = await Venue.findOrCreate({
      where: { name: row.name },
      defaults: { ...row, notes: SEED_NOTE },
      transaction,
    });
    venues.push(venue);
    counts[created ? 'created' : 'skipped']++;
  }
  return { venues, counts };
}

async function findSeedVenues(transaction) {
  return Venue.findAll({
    where: {
      name: { [Op.in]: VENUE_ROWS.map((row) => row.name) },
      notes: SEED_NOTE,
    },
    transaction,
  });
}

module.exports = { SEED_NOTE, VENUE_ROWS, createVenues, findSeedVenues };
