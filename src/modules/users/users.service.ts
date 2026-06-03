import bcrypt from 'bcryptjs';
import { NotFoundError, ConflictError } from '../../common/errors/AppError';
import logger from '../../common/logger/logger';
import { enqueue } from '../../common/utils/queue';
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
    // enqueue keeps bcrypt concurrency bounded under load
    const passwordHash = await enqueue(() => bcrypt.hash(dto.password, 10));
    const user = await this.userRepo.create({
      name: dto.name,
      email: dto.email,
      role: dto.role ?? 'user',
      passwordHash,
    });
    logger.info('User created', { userId: user.id, email: user.email, role: user.role });
    return user;
  }

  async update(id: string, dto: UpdateUserDto): Promise<User> {
    this.getById(id);
    const user = await this.userRepo.update(id, dto);
    logger.info('User updated', { userId: id, fields: Object.keys(dto) });
    return user;
  }

  async delete(id: string): Promise<void> {
    this.getById(id);
    await this.userRepo.delete(id);
    logger.info('User deleted', { userId: id });
  }
}
