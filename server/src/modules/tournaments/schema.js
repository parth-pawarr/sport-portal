const { z } = require('zod');
const { rulesSchema } = require('./rules');

const formats = ['knockout', 'round_robin', 'groups_knockout'];
const statuses = ['draft', 'published', 'ongoing', 'completed'];
const id = z.coerce.number().int().positive();
const name = z.string().trim().min(1, 'Tournament name is required').max(150);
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
const noBody = z.object({});
const noParams = z.object({});
const noQuery = z.object({});
const idParams = z.object({ id });

const listSchema = z.object({
  body: noBody,
  params: noParams,
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).default(''),
    sport_id: id.optional(),
    status: z.enum(statuses).optional(),
    format: z.enum(formats).optional(),
  }),
});
const getSchema = z.object({ body: noBody, params: idParams, query: noQuery });
const defaultsSchema = z.object({
  body: noBody,
  params: noParams,
  query: z.object({ sportId: id }),
});
const createSchema = z.object({
  params: noParams,
  query: noQuery,
  body: z
    .object({
      name,
      sport_id: id,
      format: z.enum(formats),
      start_date: date,
      end_date: date,
      rules: rulesSchema.optional(),
    })
    .refine((values) => values.end_date >= values.start_date, {
      path: ['end_date'],
      message: 'End date cannot be before start date',
    }),
});
const updateSchema = z.object({
  params: idParams,
  query: noQuery,
  body: z
    .object({
      name: name.optional(),
      sport_id: id.optional(),
      format: z.enum(formats).optional(),
      start_date: date.optional(),
      end_date: date.optional(),
      rules: rulesSchema.optional(),
    })
    .refine(
      (values) => Object.keys(values).length > 0,
      'At least one field is required',
    ),
});
const deleteSchema = z.object({
  body: noBody,
  params: idParams,
  query: noQuery,
});
const addTeamSchema = z.object({
  params: idParams,
  query: noQuery,
  body: z.object({
    team_id: id,
    seed: z.coerce.number().int().positive().nullable().optional(),
  }),
});
const removeTeamSchema = z.object({
  body: noBody,
  params: z.object({ id, teamId: id }),
  query: noQuery,
});
const replaceVenuesSchema = z.object({
  params: idParams,
  query: noQuery,
  body: z.object({
    venue_ids: z
      .array(id)
      .max(100)
      .refine(
        (ids) => new Set(ids).size === ids.length,
        'Venue ids must be unique',
      ),
  }),
});
const publishSchema = z.object({
  body: noBody,
  params: idParams,
  query: noQuery,
});

module.exports = {
  addTeamSchema,
  createSchema,
  defaultsSchema,
  deleteSchema,
  formats,
  getSchema,
  listSchema,
  publishSchema,
  removeTeamSchema,
  replaceVenuesSchema,
  statuses,
  updateSchema,
};
