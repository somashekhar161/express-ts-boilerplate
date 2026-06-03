import { randomUUID } from 'crypto';
import { posts, postMutex } from '../../store';
import type { Post, CreatePostDto, UpdatePostDto } from './posts.types';

export class PostRepository {
  findAll(authorId?: string): Post[] {
    const all = Array.from(posts.values());
    return authorId ? all.filter((p) => p.authorId === authorId) : all;
  }

  findById(id: string): Post | undefined {
    return posts.get(id);
  }

  async create(dto: CreatePostDto): Promise<Post> {
    return postMutex.runExclusive(() => {
      const post: Post = { id: randomUUID(), ...dto, createdAt: new Date().toISOString() };
      posts.set(post.id, post);
      return post;
    });
  }

  async update(id: string, dto: UpdatePostDto): Promise<Post> {
    return postMutex.runExclusive(() => {
      const post = posts.get(id)!;
      const updated = { ...post, ...dto };
      posts.set(id, updated);
      return updated;
    });
  }

  async delete(id: string): Promise<void> {
    return postMutex.runExclusive(() => {
      posts.delete(id);
    });
  }
}
