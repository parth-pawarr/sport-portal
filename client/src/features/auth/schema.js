import { z } from 'zod';

const email = z.string().trim().email('Enter a valid email address').max(254);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Enter your password').max(72),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(120),
  email,
  password: z.string().min(8, 'Use at least 8 characters').max(72),
});
