const { sequelize } = require('../models');
const { assertSafeTarget, parseArgs, targetSummary } = require('./config');
const { resetSeedDemo } = require('./reset');
const { seedDemo } = require('./seed');
const { printResetSummary, printSeedSummary } = require('./summary');

async function main(argv = process.argv.slice(2), env = process.env) {
  const { command, options } = parseArgs(argv);
  assertSafeTarget(env, options);
  console.log(targetSummary(env, command, options));
  if (!options.yes) {
    console.log('No changes made. Re-run with --yes to continue.');
    return;
  }
  const started = Date.now();
  if (command === 'reset') {
    const result = await sequelize.transaction((transaction) =>
      resetSeedDemo(transaction),
    );
    printResetSummary(result);
  } else {
    const result = await seedDemo(options, env);
    printSeedSummary(result);
  }
  console.log(`Elapsed: ${((Date.now() - started) / 1000).toFixed(2)} seconds`);
}

if (require.main === module) {
  main()
    .catch((error) => {
      console.error(`Demo seed failed: ${error.message}`);
      process.exitCode = 1;
    })
    .finally(() => sequelize.close());
}

module.exports = { main };
