import { z } from 'zod';

export const playerProfileSchema = z.object({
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
});
