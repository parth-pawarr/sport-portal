'use strict';

const canonicalSports = [
  { name: 'Cricket', scoring_type: 'cricket' },
  { name: 'Football', scoring_type: 'football' },
  { name: 'Volleyball', scoring_type: 'volleyball' },
  { name: 'Kabaddi', scoring_type: 'kabaddi' },
];

async function up() {
  const { Sport } = require('../models');
  for (const sport of canonicalSports) {
    await Sport.findOrCreate({
      where: { name: sport.name },
      defaults: { ...sport, description: null, active: true },
    });
  }
}

async function down() {
  // Seed rows are kept; sports are deactivated instead of deleted.
}

module.exports = { canonicalSports, down, up };
