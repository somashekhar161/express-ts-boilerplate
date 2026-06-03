import type { Request, Response, NextFunction } from 'express';
import type { PostService } from './posts.service';
import type { CreatePostDto, UpdatePostDto } from './posts.types';

export class PostController {
  constructor(private readonly postService: PostService) {}

  getAll = (req: Request, res: Response, next: NextFunction) => {
    try {
      const authorId = req.query.authorId as string | undefined;
      res.json(this.postService.getAll(authorId));
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(this.postService.getById(req.params.id as string));
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.postService.create(req.body as CreatePostDto));
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.postService.update(req.params.id as string, req.body as UpdatePostDto));
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.postService.delete(req.params.id as string);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
