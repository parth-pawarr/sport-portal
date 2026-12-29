import { z } from 'zod';

export const venueSchema = z.object({
  name: z.string().trim().min(1, 'Venue name is required').max(100),
  type: z.enum(['ground', 'court']),
  location: z.string().trim().max(200),
  notes: z.string().trim().max(500),
  active: z.boolean(),
});
