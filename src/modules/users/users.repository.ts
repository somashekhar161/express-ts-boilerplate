import { randomUUID } from 'crypto';
import { users } from '../../store';
import { User, CreateUserDto, UpdateUserDto } from './users.types';

export class UserRepository {
  findAll(): User[] {
    return Array.from(users.values());
  }

  findById(id: string): User | undefined {
    return users.get(id);
  }

  findByEmail(email: string): User | undefined {
    return Array.from(users.values()).find((u) => u.email === email);
  }

  create(dto: CreateUserDto): User {
    const user: User = { id: randomUUID(), ...dto, createdAt: new Date().toISOString() };
    users.set(user.id, user);
    return user;
  }

  update(id: string, dto: UpdateUserDto): User {
    const user = users.get(id)!;
    const updated = { ...user, ...dto };
    users.set(id, updated);
    return updated;
  }

  delete(id: string): void {
    users.delete(id);
  }
}
