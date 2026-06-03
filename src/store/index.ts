import { Mutex } from 'async-mutex';
import type { StoredUser } from '../modules/users/users.types';
import type { Post } from '../modules/posts/posts.types';

// Swap these Maps with DB client calls when moving to a real database
export const users = new Map<string, StoredUser>();
export const posts = new Map<string, Post>();

// Guards concurrent write operations — critical when moving to async DB calls
export const userMutex = new Mutex();
export const postMutex = new Mutex();
