import { z } from 'zod';
import { createUserSchema, updateUserSchema } from './users.schemas';

export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;
