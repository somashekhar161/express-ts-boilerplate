import type { z } from 'zod';
import type { createPostSchema, updatePostSchema } from './posts.schemas';

export interface Post {
  id: string;
  title: string;
  body: string;
  authorId: string;
  createdAt: string;
}

export type CreatePostDto = z.infer<typeof createPostSchema>;
export type UpdatePostDto = z.infer<typeof updatePostSchema>;
