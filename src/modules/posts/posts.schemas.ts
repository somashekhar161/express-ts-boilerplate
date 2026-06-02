import { z } from 'zod';

export const createPostSchema = z.object({
  title: z.string().min(1, 'title is required').max(200),
  body: z.string().min(1, 'body is required'),
  authorId: z.string().uuid({ message: 'authorId must be a valid UUID' }),
});

export const updatePostSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  body: z.string().min(1).optional(),
}).refine((data) => Object.values(data).some((v) => v !== undefined), {
  message: 'At least one field must be provided',
});
