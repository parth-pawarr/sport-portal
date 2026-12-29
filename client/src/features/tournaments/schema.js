import { z } from 'zod';

const amount = z.number().int().nonnegative();
const positiveOrEmpty = z.number().int().positive().nullable();
const pointsSchema = z.object({
  win: amount,
  draw: amount,
  loss: amount,
  win_3_2: amount.optional(),
  loss_2_3: amount.optional(),
});
const deciderSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('penalty_shootout'),
    kicks_each: z.number().int().positive(),
    sudden_death: z.boolean(),
    extra_time_optional: z.boolean(),
  }),
  z.object({
    type: z.literal('super_over'),
    balls_each: z.number().int().positive(),
    repeat_until_lead: z.boolean(),
  }),
  z.object({ type: z.literal('not_required') }),
  z.object({
    type: z.literal('raids'),
    raids_each: z.number().int().positive(),
    golden_raid: z.boolean(),
  }),
]);

export const rulesSchema = z
  .object({
    points: pointsSchema,
    tie_break_order: z
      .array(z.string().min(1))
      .min(1, 'Add at least one tie-break rule'),
    walkover_grace_minutes: amount,
    group_size: z.number().int().min(3).max(5),
    teams_advancing_per_group: z.number().int().positive(),
    match_duration_minutes: positiveOrEmpty,
    break_minutes_between_matches: z
      .number()
      .int()
      .positive()
      .max(1440)
      .default(15),
    team_rest_minutes: z.number().int().positive().max(10080).default(60),
    cricket_overs_per_innings: positiveOrEmpty,
    volleyball_sets_to_win: positiveOrEmpty,
    volleyball_points_per_set: positiveOrEmpty,
    volleyball_deciding_set_points: positiveOrEmpty,
    kabaddi_match_length_minutes: positiveOrEmpty,
    knockout_tie_decider: deciderSchema,
  })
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

export const tournamentSchema = z
  .object({
    name: z.string().trim().min(1, 'Tournament name is required').max(150),
    sport_id: z.coerce.number().int().positive('Choose a sport'),
    format: z.enum(['knockout', 'round_robin', 'groups_knockout']),
    start_date: z.string().date('Enter a valid start date'),
    end_date: z.string().date('Enter a valid end date'),
    rules: rulesSchema,
  })
  .refine((values) => values.end_date >= values.start_date, {
    path: ['end_date'],
    message: 'End date cannot be before start date',
  });
