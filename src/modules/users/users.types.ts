import type { z } from 'zod';
import type { createUserSchema, updateUserSchema } from './users.schemas';

export type Role = 'admin' | 'user';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt: string;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;

export type CreateUserRecord = {
  name: string;
  email: string;
  role: Role;
  passwordHash: string;
};
