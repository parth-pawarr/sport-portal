const { z } = require('zod');
const { getRuleDefaults, tieBreaks } = require('./defaults');

const nonnegative = z.number().int().min(0);
const positive = z.number().int().positive();
const nullablePositive = positive.max(1440).nullable();
const pointsSchema = z
  .object({
    win: nonnegative,
    draw: nonnegative,
    loss: nonnegative,
    win_3_2: nonnegative.optional(),
    loss_2_3: nonnegative.optional(),
  })
  .strict();

const deciderSchema = z.discriminatedUnion('type', [
  z
    .object({
      type: z.literal('penalty_shootout'),
      kicks_each: positive,
      sudden_death: z.boolean(),
      extra_time_optional: z.boolean(),
    })
    .strict(),
  z
    .object({
      type: z.literal('super_over'),
      balls_each: positive,
      repeat_until_lead: z.boolean(),
    })
    .strict(),
  z.object({ type: z.literal('not_required') }).strict(),
  z
    .object({
      type: z.literal('raids'),
      raids_each: positive,
      golden_raid: z.boolean(),
    })
    .strict(),
]);

const rulesSchema = z
  .object({
    points: pointsSchema,
    tie_break_order: z.array(z.string().min(1)).min(1),
    walkover_grace_minutes: nonnegative,
    group_size: z.number().int().min(3).max(5),
    round_robin_legs: z.number().int().min(1).max(2).default(1),
    teams_advancing_per_group: positive,
    match_duration_minutes: nullablePositive,
    break_minutes_between_matches: positive.max(1440).default(15),
    team_rest_minutes: positive.max(10080).default(60),
    cricket_overs_per_innings: nullablePositive,
    volleyball_sets_to_win: nullablePositive,
    volleyball_points_per_set: nullablePositive,
    volleyball_deciding_set_points: nullablePositive,
    kabaddi_match_length_minutes: nullablePositive,
    knockout_tie_decider: deciderSchema,
  })
  .strict()
  .superRefine((rules, context) => {
    if (rules.teams_advancing_per_group > rules.group_size) {
      context.addIssue({
        code: 'custom',
        path: ['teams_advancing_per_group'],
        message: 'Advancing teams cannot exceed group size',
      });
    }
    if (
      rules.volleyball_deciding_set_points !== null &&
      rules.volleyball_points_per_set !== null &&
      rules.volleyball_deciding_set_points > rules.volleyball_points_per_set
    ) {
      context.addIssue({
        code: 'custom',
        path: ['volleyball_deciding_set_points'],
        message: 'Deciding set points cannot exceed regular set points',
      });
    }
  });

function validateRulesForSport(rules, scoringType) {
  const parsed = rulesSchema.parse(rules);
  const defaults = getRuleDefaults(scoringType);
  if (!defaults) return false;
  const allowed = tieBreaks[scoringType];
  if (parsed.tie_break_order.some((rule) => !allowed.includes(rule)))
    return false;
  if (scoringType === 'volleyball') {
    return (
      parsed.knockout_tie_decider.type === 'not_required' &&
      parsed.points.win_3_2 !== undefined &&
      parsed.points.loss_2_3 !== undefined &&
      parsed.volleyball_sets_to_win !== null &&
      parsed.volleyball_points_per_set !== null &&
      parsed.volleyball_deciding_set_points !== null
    );
  }
  if (
    parsed.points.win_3_2 !== undefined ||
    parsed.points.loss_2_3 !== undefined
  )
    return false;
  const expected = {
    football: 'penalty_shootout',
    cricket: 'super_over',
    kabaddi: 'raids',
  }[scoringType];
  if (parsed.knockout_tie_decider.type !== expected) return false;
  if (scoringType !== 'cricket' && parsed.cricket_overs_per_innings !== null)
    return false;
  if (scoringType !== 'kabaddi' && parsed.kabaddi_match_length_minutes !== null)
    return false;
  if (
    scoringType !== 'volleyball' &&
    (parsed.volleyball_sets_to_win !== null ||
      parsed.volleyball_points_per_set !== null ||
      parsed.volleyball_deciding_set_points !== null)
  )
    return false;
  return true;
}

function missingRequiredRules(rules, scoringType, format) {
  const missing = [];
  const values = rules ?? {};
  for (const key of ['match_duration_minutes']) {
    if (values[key] == null) missing.push(`rules.${key}`);
  }
  if (scoringType === 'cricket' && values.cricket_overs_per_innings == null)
    missing.push('rules.cricket_overs_per_innings');
  if (scoringType === 'kabaddi' && values.kabaddi_match_length_minutes == null)
    missing.push('rules.kabaddi_match_length_minutes');
  if (format === 'groups_knockout') {
    if (values.group_size == null) missing.push('rules.group_size');
    if (values.teams_advancing_per_group == null)
      missing.push('rules.teams_advancing_per_group');
  }
  return missing;
}

module.exports = { missingRequiredRules, rulesSchema, validateRulesForSport };
