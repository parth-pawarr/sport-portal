const { z } = require('zod');
const { localDateTimeToUtc } = require('./time');

const id = z.coerce.number().int().positive();
const date = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .refine((value) => {
    const parsed = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsed.valueOf()) &&
      parsed.toISOString().slice(0, 10) === value
    );
  }, 'Enter a valid date');
const time = z
  .string()
  .regex(/^\d{2}:\d{2}$/)
  .refine((value) => {
    const [hours, minutes] = value.split(':').map(Number);
    return hours < 24 && minutes < 60;
  }, 'Enter a valid local time');
const minutes = (max) => z.number().int().positive().max(max);
const noQuery = z.object({});
const noBody = z.object({});
const tournamentParams = z.object({ id });
const matchParams = z.object({ matchId: id });

const scheduleBody = z
  .object({
    start_date: date,
    end_date: date,
    daily_start_time: time,
    daily_end_time: time,
    venue_ids: z.array(id).min(1).max(100),
    skip_dates: z.array(date).max(100).optional().default([]),
    match_duration_minutes: minutes(1440).optional(),
    break_minutes_between_matches: minutes(1440).optional(),
    team_rest_minutes: minutes(10080).optional(),
    overwrite: z.boolean().optional().default(false),
  })
  .refine((value) => value.end_date >= value.start_date, {
    path: ['end_date'],
    message: 'End date cannot be before start date',
  })
  .refine((value) => value.daily_start_time < value.daily_end_time, {
    path: ['daily_end_time'],
    message: 'Daily end time must be after start time',
  })
  .refine((value) => new Set(value.venue_ids).size === value.venue_ids.length, {
    path: ['venue_ids'],
    message: 'Venue ids must be unique',
  });

const previewSchema = z.object({
  params: tournamentParams,
  query: noQuery,
  body: scheduleBody,
});
const applySchema = previewSchema;
const patchSchema = z.object({
  params: matchParams,
  query: noQuery,
  body: z.object({
    venue_id: id,
    scheduled_at: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2})?(?:Z|[+-]\d{2}:\d{2})?$/)
      .refine((value) => {
        try {
          localDateTimeToUtc(
            value,
            process.env.INSTITUTE_TIME_ZONE || 'Asia/Kolkata',
          );
          return true;
        } catch {
          return false;
        }
      }, 'Enter a valid institute local date and time'),
  }),
});
const clearSchema = z.object({
  params: tournamentParams,
  query: noQuery,
  body: noBody,
});

module.exports = { applySchema, clearSchema, patchSchema, previewSchema };
