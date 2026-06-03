import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { UnauthorizedError } from '../../common/errors/AppError';
import { env } from '../../env';
import type { UserRepository } from '../users/users.repository';
import type { UserService } from '../users/users.service';
import type { CreateUserDto, User } from '../users/users.types';
import type { LoginDto } from './auth.schemas';

export interface AuthResult {
  token: string;
  user: User;
}

export class AuthService {
  constructor(
    private readonly userRepo: UserRepository,
    private readonly userService: UserService
  ) {}

  async register(dto: CreateUserDto): Promise<AuthResult> {
    const user = await this.userService.create(dto);
    const token = this.sign(user);
    return { token, user };
  }

  async login(dto: LoginDto): Promise<AuthResult> {
    const stored = this.userRepo.findStoredByEmail(dto.email);
    if (!stored) throw new UnauthorizedError('Invalid email or password');

    const match = await bcrypt.compare(dto.password, stored.passwordHash);
    if (!match) throw new UnauthorizedError('Invalid email or password');

    const { passwordHash: _passwordHash, ...user } = stored;
    const token = this.sign(user);
    return { token, user };
  }

  private sign(user: User): string {
    return jwt.sign({ id: user.id, email: user.email, role: user.role }, env.JWT_SECRET, {
      expiresIn: env.JWT_EXPIRES_IN,
    } as jwt.SignOptions);
  }
}
