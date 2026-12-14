const { z } = require('zod');

const profileFields = {
  enrollment_no: z
    .string()
    .trim()
    .min(1, 'Enrollment number is required')
    .max(30),
  department: z.string().trim().min(1, 'Department is required').max(100),
  year: z.coerce.number().int().min(1).max(6),
  phone: z
    .string()
    .regex(
      /^\+?\d{10,15}$/,
      'Enter 10 to 15 digits with an optional leading +',
    ),
};

const profileSchema = z.object({
  body: z.object(profileFields),
  params: z.object({}),
  query: z.object({}),
});
const ownProfileSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({}),
});
const idSchema = z.object({
  body: z.object({}),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}),
});
const updateSchema = z.object({
  body: z.object(profileFields),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}),
});
const statusSchema = z.object({
  body: z.object({ status: z.enum(['active', 'inactive']) }),
  params: z.object({ id: z.coerce.number().int().positive() }),
  query: z.object({}),
});
const listSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    search: z.string().trim().max(100).default(''),
  }),
});

module.exports = {
  idSchema,
  listSchema,
  ownProfileSchema,
  profileSchema,
  statusSchema,
  updateSchema,
};
