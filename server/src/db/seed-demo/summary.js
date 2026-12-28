function printSeedSummary(result) {
  console.log('\nCreated / skipped by table:');
  for (const [table, counts] of Object.entries(result.counts))
    console.log(
      `  ${table}: ${counts.created} created, ${counts.skipped} skipped`,
    );
  console.log('\nTournaments:');
  for (const { tournament, teamCount, status } of result.tournaments)
    console.log(
      `  ${tournament.name}: ${teamCount} teams, id=${tournament.id}, ${status}`,
    );
  if (result.skipped.length) {
    console.log('\nSkipped:');
    for (const message of result.skipped) console.log(`  ${message}`);
  }
  console.log('\nDemo logins:');
  console.log('  seed.admin@seed.example (Admin)');
  console.log('  seed.coordinator@seed.example (Coordinator)');
  console.log('  seed.player@seed.example (Player)');
  console.log(
    `  Password: ${result.password ?? 'configured in SEED_DEMO_PASSWORD (not printed)'}`,
  );
}

function printResetSummary(result) {
  console.log('Seed demo reset complete. Deleted rows:');
  for (const [table, count] of Object.entries(result.deleted ?? {}))
    console.log(`  ${table}: ${count}`);
}

module.exports = { printResetSummary, printSeedSummary };
