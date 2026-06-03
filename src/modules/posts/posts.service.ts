import { NotFoundError } from '../../common/errors/AppError';
import logger from '../../common/logger/logger';
import type { PostRepository } from './posts.repository';
import type { UserRepository } from '../users/users.repository';
import type { Post, CreatePostDto, UpdatePostDto } from './posts.types';

export class PostService {
  constructor(
    private readonly postRepo: PostRepository,
    private readonly userRepo: UserRepository
  ) {}

  getAll(authorId?: string): Post[] {
    return this.postRepo.findAll(authorId);
  }

  getById(id: string): Post {
    const post = this.postRepo.findById(id);
    if (!post) {
      logger.warn('Post not found', { postId: id });
      throw new NotFoundError('Post not found', 'POST_NOT_FOUND');
    }
    return post;
  }

  create(dto: CreatePostDto): Post {
    if (!this.userRepo.findById(dto.authorId)) {
      logger.warn('Post create failed — author not found', { authorId: dto.authorId });
      throw new NotFoundError('Author not found', 'USER_NOT_FOUND');
    }
    const post = this.postRepo.create(dto);
    logger.info('Post created', { postId: post.id, authorId: post.authorId });
    return post;
  }

  update(id: string, dto: UpdatePostDto): Post {
    this.getById(id);
    const post = this.postRepo.update(id, dto);
    logger.info('Post updated', { postId: id, fields: Object.keys(dto) });
    return post;
  }

  delete(id: string): void {
    this.getById(id);
    this.postRepo.delete(id);
    logger.info('Post deleted', { postId: id });
  }
}
