import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { User } from '../entities/user.entity';
import { UserRepositoryPort } from '../ports/user.repository.port';
import {
  DuplicateEntityException,
  EntityNotFoundException,
} from '../../../common/exceptions/domain.exceptions';

const SALT_ROUNDS = 10;

@Injectable()
export class UserService {
  constructor(private readonly userRepo: UserRepositoryPort) {}

  async findById(id: string): Promise<User> {
    const user = await this.userRepo.findById(id);
    if (!user) {
      throw new EntityNotFoundException('User', id);
    }
    return user;
  }

  findByEmail(email: string): Promise<User | null> {
    return this.userRepo.findByEmail(email.toLowerCase().trim());
  }

  async create(data: {
    email: string;
    password: string;
    name: string;
  }): Promise<User> {
    const email = data.email.toLowerCase().trim();
    const existing = await this.userRepo.findByEmail(email);
    if (existing) {
      throw new DuplicateEntityException(
        `Ya existe un usuario con el email ${email}`,
      );
    }

    const user = new User();
    user.email = email;
    user.name = data.name.trim();
    user.passwordHash = await bcrypt.hash(data.password, SALT_ROUNDS);
    return this.userRepo.save(user);
  }

  comparePassword(plain: string, hash: string): Promise<boolean> {
    return bcrypt.compare(plain, hash);
  }
}
