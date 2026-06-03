import type { Request, Response, NextFunction } from 'express';
import type { AuthService } from './auth.service';
import type { CreateUserDto } from '../users/users.types';
import type { LoginDto } from './auth.schemas';

export class AuthController {
  constructor(private readonly authService: AuthService) {}

  register = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.status(201).json(await this.authService.register(req.body as CreateUserDto));
    } catch (err) {
      next(err);
    }
  };

  login = async (req: Request, res: Response, next: NextFunction) => {
    try {
      res.json(await this.authService.login(req.body as LoginDto));
    } catch (err) {
      next(err);
    }
  };

  me = (req: Request, res: Response) => {
    res.json(req.user);
  };
}
