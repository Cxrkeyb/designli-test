import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { UserService } from '../../../users/domain/services/user.service';
import { User } from '../../../users/domain/entities/user.entity';
import { InvalidCredentialsException } from '../../../common/exceptions/domain.exceptions';

const buildUser = (): User =>
  Object.assign(new User(), {
    id: 'u1',
    email: 'demo@designli.co',
    name: 'Demo',
    passwordHash: 'hashed',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

describe('AuthService', () => {
  let authService: AuthService;
  let userService: jest.Mocked<UserService>;
  let jwtService: jest.Mocked<JwtService>;

  beforeEach(() => {
    userService = {
      findByEmail: jest.fn(),
      comparePassword: jest.fn(),
      create: jest.fn(),
    } as unknown as jest.Mocked<UserService>;

    jwtService = {
      sign: jest.fn().mockReturnValue('signed.jwt.token'),
    } as unknown as jest.Mocked<JwtService>;

    authService = new AuthService(userService, jwtService);
  });

  it('login retorna accessToken y user con credenciales válidas', async () => {
    userService.findByEmail.mockResolvedValue(buildUser());
    userService.comparePassword.mockResolvedValue(true);

    const result = await authService.login('demo@designli.co', 'password123');

    expect(result.accessToken).toBe('signed.jwt.token');
    expect(result.user).toEqual({
      id: 'u1',
      email: 'demo@designli.co',
      name: 'Demo',
    });
    expect(jwtService.sign).toHaveBeenCalledWith({
      sub: 'u1',
      email: 'demo@designli.co',
    });
  });

  it('lanza InvalidCredentialsException si el usuario no existe', async () => {
    userService.findByEmail.mockResolvedValue(null);

    await expect(
      authService.login('nope@x.co', 'password123'),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });

  it('lanza InvalidCredentialsException si la contraseña es incorrecta', async () => {
    userService.findByEmail.mockResolvedValue(buildUser());
    userService.comparePassword.mockResolvedValue(false);

    await expect(
      authService.login('demo@designli.co', 'wrong'),
    ).rejects.toBeInstanceOf(InvalidCredentialsException);
  });
});
