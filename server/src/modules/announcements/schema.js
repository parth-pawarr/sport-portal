const { z } = require('zod');

const id = z.coerce.number().int().positive();
const empty = z.object({});

const listAnnouncementsSchema = z.object({
  params: empty,
  query: z.object({
    tournament_id: id.optional(),
    limit: z.coerce.number().int().min(1).max(100).default(20),
  }),
  body: empty,
});

const createAnnouncementSchema = z.object({
  params: empty,
  query: empty,
  body: z
    .object({
      tournament_id: id.nullable().optional(),
      title: z.string().trim().min(2).max(150),
      body: z.string().trim().min(5).max(5000),
      send_email: z.boolean().default(true),
    })
    .strict(),
});

const myNotificationsSchema = z.object({
  params: empty,
  query: empty,
  body: empty,
});

const markReadSchema = z.object({
  params: z.object({ id }),
  query: empty,
  body: empty,
});

const emailLogSchema = z.object({
  params: empty,
  query: z.object({
    limit: z.coerce.number().int().min(1).max(100).default(50),
  }),
  body: empty,
});

module.exports = {
  createAnnouncementSchema,
  emailLogSchema,
  listAnnouncementsSchema,
  markReadSchema,
  myNotificationsSchema,
};
