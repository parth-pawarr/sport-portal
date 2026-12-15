const { z } = require('zod');

const id = z.coerce.number().int().positive();
const name = z.string().trim().min(1, 'Team name is required').max(100);
const empty = () => z.object({});

const listSchema = z.object({
  body: empty(),
  params: empty(),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).default(''),
    sport_id: id.optional(),
  }),
});
const getSchema = z.object({
  body: empty(),
  params: z.object({ id }),
  query: empty(),
});
const createSchema = z.object({
  params: empty(),
  query: empty(),
  body: z.object({ name, sport_id: id }),
});
const updateSchema = z.object({
  query: empty(),
  params: z.object({ id }),
  body: z
    .object({ name: name.optional(), sport_id: id.optional() })
    .refine(
      (values) => Object.keys(values).length > 0,
      'At least one field is required',
    ),
});
const deleteSchema = z.object({
  body: empty(),
  params: z.object({ id }),
  query: empty(),
});
const addMemberSchema = z.object({
  params: z.object({ id }),
  query: empty(),
  body: z.object({ player_id: id }),
});
const removeMemberSchema = z.object({
  body: empty(),
  query: empty(),
  params: z.object({ id, playerId: id }),
});
const captainSchema = z.object({
  query: empty(),
  params: z.object({ id }),
  body: z.object({ player_id: id }),
});
const myTeamsSchema = z.object({
  body: empty(),
  params: empty(),
  query: empty(),
});

module.exports = {
  addMemberSchema,
  captainSchema,
  createSchema,
  deleteSchema,
  getSchema,
  listSchema,
  myTeamsSchema,
  removeMemberSchema,
  updateSchema,
};
