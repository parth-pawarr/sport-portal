const { z } = require('zod');

const scoringTypes = ['cricket', 'football', 'volleyball', 'kabaddi'];
const sportFields = {
  name: z.string().trim().min(1, 'Sport name is required').max(100),
  scoring_type: z.enum(scoringTypes),
  description: z.string().trim().max(500).nullable().optional(),
};
const empty = { params: z.object({}), query: z.object({}) };

const createSchema = z.object({ ...empty, body: z.object(sportFields) });
const updateSchema = z.object({
  ...empty,
  params: z.object({ id: z.coerce.number().int().positive() }),
  body: z
    .object({
      name: sportFields.name.optional(),
      scoring_type: sportFields.scoring_type.optional(),
      description: sportFields.description,
    })
    .refine(
      (body) => Object.keys(body).length > 0,
      'At least one field is required',
    ),
});
const activeSchema = z.object({
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}),
  body: z.object({ active: z.boolean() }),
});
const listSchema = z.object({
  params: z.object({}),
  body: z.object({}),
  query: z.object({
    include_inactive: z
      .enum(['true', 'false'])
      .default('false')
      .transform((value) => value === 'true'),
  }),
});

module.exports = {
  activeSchema,
  createSchema,
  listSchema,
  scoringTypes,
  updateSchema,
};
