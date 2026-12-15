import { z } from 'zod';

export const teamSchema = z.object({
  name: z.string().trim().min(1, 'Team name is required').max(100),
  sport_id: z.coerce.number().int().positive('Choose a sport'),
});
