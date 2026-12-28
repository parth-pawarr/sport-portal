const DEFAULTS = { departments: 8, playersPerDept: 40, seed: 20261228 };
const DEPARTMENTS = [
  'Mechanical',
  'Computer',
  'Civil',
  'Electrical',
  'E&TC',
  'MBA',
  'Chemical',
  'IT',
];

function parseArgs(argv) {
  const options = { ...DEFAULTS, yes: false, allowRemote: false };
  let departmentCount = DEFAULTS.departments;
  let command = argv[0] ?? 'create';
  if (!['create', 'reset'].includes(command)) command = 'create';
  for (const value of argv.slice(
    argv[0] === 'create' || argv[0] === 'reset' ? 1 : 0,
  )) {
    if (value === '--yes') options.yes = true;
    else if (value === '--i-know-this-is-not-local') options.allowRemote = true;
    else if (
      /^--(?:departments|players-per-dept|seed|extra-teams)=/.test(value)
    ) {
      const [key, raw] = value.slice(2).split('=');
      const name =
        { 'players-per-dept': 'playersPerDept', 'extra-teams': 'extraTeams' }[
          key
        ] ?? key;
      if (!/^\d+$/.test(raw))
        throw new Error(`${value} must use a non-negative integer`);
      if (name === 'departments') departmentCount = Number(raw);
      else options[name] = Number(raw);
    } else throw new Error(`Unknown option: ${value}`);
  }
  if (departmentCount < 1 || departmentCount > DEPARTMENTS.length)
    throw new Error(
      `--departments must be between 1 and ${DEPARTMENTS.length}`,
    );
  options.departments = DEPARTMENTS.slice(0, departmentCount);
  options.extraTeams ??= Math.min(5, departmentCount);
  if (options.playersPerDept < 1)
    throw new Error('--players-per-dept must be positive');
  if (options.extraTeams > options.departments.length)
    throw new Error('--extra-teams cannot exceed the department count');
  return { command, options };
}

function assertSafeTarget(env, options) {
  if (env.NODE_ENV === 'production')
    throw new Error('Demo seeding is disabled in production');
  const host = (env.DB_HOST || '127.0.0.1').toLowerCase();
  if (
    !['127.0.0.1', 'localhost', 'mysql'].includes(host) &&
    !options.allowRemote
  )
    throw new Error(
      `Database host ${host} is not local; pass --i-know-this-is-not-local to continue`,
    );
}

function targetSummary(env, command, options) {
  const count = options.departments.length * options.playersPerDept;
  return `${command === 'reset' ? 'Reset' : `Create demo data for ${count} players and ${options.departments.length} departments`} in database "${env.DB_NAME || '(unset)'}" on ${env.DB_HOST || '127.0.0.1'}.`;
}

module.exports = {
  DEFAULTS,
  DEPARTMENTS,
  assertSafeTarget,
  parseArgs,
  targetSummary,
};
