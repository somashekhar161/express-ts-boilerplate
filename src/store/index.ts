import { User } from '../modules/users/users.types';
import { Post } from '../modules/posts/posts.types';

// Swap these Maps with DB client calls when moving to a real database
export const users = new Map<string, User>();
export const posts = new Map<string, Post>();
