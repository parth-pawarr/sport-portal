import { z } from 'zod';

export const scoringTypes = ['cricket', 'football', 'volleyball', 'kabaddi'];
export const sportSchema = z.object({
  name: z.string().trim().min(1, 'Sport name is required').max(100),
  scoring_type: z.enum(scoringTypes),
  description: z.string().trim().max(500),
});
