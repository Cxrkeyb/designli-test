import { User } from '../entities/user.entity';

/**
 * Port del repositorio de User.
 * Se usa abstract class (no interface) porque TypeScript borra las interfaces en
 * compilación y NestJS necesita un token en runtime para la inyección de dependencias.
 */
export abstract class UserRepositoryPort {
  abstract findById(id: string): Promise<User | null>;
  abstract findByEmail(email: string): Promise<User | null>;
  abstract save(user: User): Promise<User>;
}
