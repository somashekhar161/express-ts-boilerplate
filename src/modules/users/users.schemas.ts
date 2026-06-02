import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().min(1, 'name is required').max(100),
  email: z.string().email({ message: 'must be a valid email' }),
});

export const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email({ message: 'must be a valid email' }).optional(),
}).refine((data) => Object.values(data).some((v) => v !== undefined), {
  message: 'At least one field must be provided',
});
