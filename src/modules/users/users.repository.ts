import { randomUUID } from 'crypto';
import { users } from '../../store';
import type { User, StoredUser, CreateUserRecord, UpdateUserDto } from './users.types';

function sanitize({ passwordHash: _ph, ...user }: StoredUser): User {
  return user;
}

export class UserRepository {
  findAll(): User[] {
    return Array.from(users.values()).map(sanitize);
  }

  findById(id: string): User | undefined {
    const stored = users.get(id);
    return stored ? sanitize(stored) : undefined;
  }

  findByEmail(email: string): User | undefined {
    const stored = Array.from(users.values()).find((u) => u.email === email);
    return stored ? sanitize(stored) : undefined;
  }

  findStoredByEmail(email: string): StoredUser | undefined {
    return Array.from(users.values()).find((u) => u.email === email);
  }

  create(record: CreateUserRecord): User {
    const stored: StoredUser = { id: randomUUID(), ...record, createdAt: new Date().toISOString() };
    users.set(stored.id, stored);
    return sanitize(stored);
  }

  update(id: string, dto: UpdateUserDto): User {
    const stored = users.get(id)!;
    const updated: StoredUser = { ...stored, ...dto };
    users.set(id, updated);
    return sanitize(updated);
  }

  delete(id: string): void {
    users.delete(id);
  }
}
