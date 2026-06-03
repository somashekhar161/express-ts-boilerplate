import bcrypt from 'bcryptjs';
import { NotFoundError, ConflictError } from '../../common/errors/AppError';
import logger from '../../common/logger/logger';
import type { UserRepository } from './users.repository';
import type { User, CreateUserDto, UpdateUserDto } from './users.types';

export class UserService {
  constructor(private readonly userRepo: UserRepository) {}

  getAll(): User[] {
    return this.userRepo.findAll();
  }

  getById(id: string): User {
    const user = this.userRepo.findById(id);
    if (!user) {
      logger.warn('User not found', { userId: id });
      throw new NotFoundError('User not found', 'USER_NOT_FOUND');
    }
    return user;
  }

  async create(dto: CreateUserDto): Promise<User> {
    if (this.userRepo.findByEmail(dto.email)) {
      logger.warn('Email conflict on user create', { email: dto.email });
      throw new ConflictError('Email already in use', 'EMAIL_CONFLICT');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const user = this.userRepo.create({
      name: dto.name,
      email: dto.email,
      role: dto.role ?? 'user',
      passwordHash,
    });
    logger.info('User created', { userId: user.id, email: user.email, role: user.role });
    return user;
  }

  update(id: string, dto: UpdateUserDto): User {
    this.getById(id);
    const user = this.userRepo.update(id, dto);
    logger.info('User updated', { userId: id, fields: Object.keys(dto) });
    return user;
  }

  delete(id: string): void {
    this.getById(id);
    this.userRepo.delete(id);
    logger.info('User deleted', { userId: id });
  }
}
