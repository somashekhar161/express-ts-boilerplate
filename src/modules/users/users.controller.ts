import type { Request, Response, NextFunction } from 'express';
import type { UserService } from './users.service';
import type { CreateUserDto, UpdateUserDto } from './users.types';

export class UserController {
  constructor(private readonly userService: UserService) {}

  getAll = (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(this.userService.getAll());
    } catch (err) {
      next(err);
    }
  };

  getById = (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(this.userService.getById(req.params.id as string));
    } catch (err) {
      next(err);
    }
  };

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.userService.create(req.body as CreateUserDto));
    } catch (err) {
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.userService.update(req.params.id as string, req.body as UpdateUserDto));
    } catch (err) {
      next(err);
    }
  };

  delete = async (req: Request, res: Response, next: NextFunction) => {
    try {
      await this.userService.delete(req.params.id as string);
      res.status(204).send();
    } catch (err) {
      next(err);
    }
  };
}
