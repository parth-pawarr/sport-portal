const { z } = require('zod');

const venueTypes = ['ground', 'court'];
const name = z.string().trim().min(1, 'Venue name is required').max(100);
const type = z.enum(venueTypes);
const location = z.string().trim().max(200).nullable().optional();
const notes = z.string().trim().max(500).nullable().optional();
const noParams = z.object({});
const noBody = z.object({});
const noQuery = z.object({});
const idParams = z.object({ id: z.coerce.number().int().positive() });

const listSchema = z.object({
  body: noBody,
  params: noParams,
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).default(''),
    type: z.enum(venueTypes).optional(),
  }),
});
const getSchema = z.object({ body: noBody, params: idParams, query: noQuery });
const createSchema = z.object({
  params: noParams,
  query: noQuery,
  body: z.object({
    name,
    type,
    location,
    notes,
    active: z.boolean().optional(),
  }),
});
const updateSchema = z.object({
  params: idParams,
  query: noQuery,
  body: z
    .object({
      name: name.optional(),
      type: type.optional(),
      location,
      notes,
      active: z.boolean().optional(),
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

module.exports = {
  createSchema,
  deleteSchema,
  getSchema,
  listSchema,
  updateSchema,
  venueTypes,
};
