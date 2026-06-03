import { randomUUID } from 'crypto';
import { posts } from '../../store';
import type { Post, CreatePostDto, UpdatePostDto } from './posts.types';

export class PostRepository {
  findAll(authorId?: string): Post[] {
    const all = Array.from(posts.values());
    return authorId ? all.filter((p) => p.authorId === authorId) : all;
  }

  findById(id: string): Post | undefined {
    return posts.get(id);
  }

  create(dto: CreatePostDto): Post {
    const post: Post = { id: randomUUID(), ...dto, createdAt: new Date().toISOString() };
    posts.set(post.id, post);
    return post;
  }

  update(id: string, dto: UpdatePostDto): Post {
    const post = posts.get(id)!;
    const updated = { ...post, ...dto };
    posts.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    posts.delete(id);
  }
}
