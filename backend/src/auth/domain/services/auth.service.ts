import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UserService } from '../../../users/domain/services/user.service';
import { User } from '../../../users/domain/entities/user.entity';
import { InvalidCredentialsException } from '../../../common/exceptions/domain.exceptions';

export interface JwtPayload {
  sub: string;
  email: string;
}

export interface AuthResult {
  accessToken: string;
  user: { id: string; email: string; name: string };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private readonly jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<User> {
    const user = await this.userService.findByEmail(email);
    if (!user) {
      throw new InvalidCredentialsException();
    }
    const ok = await this.userService.comparePassword(
      password,
      user.passwordHash,
    );
    if (!ok) {
      throw new InvalidCredentialsException();
    }
    return user;
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const user = await this.validateUser(email, password);
    return this.buildAuthResult(user);
  }

  async register(data: {
    email: string;
    name: string;
    password: string;
  }): Promise<AuthResult> {
    const user = await this.userService.create(data);
    return this.buildAuthResult(user);
  }

  private buildAuthResult(user: User): AuthResult {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return {
      accessToken: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, name: user.name },
    };
  }
}
