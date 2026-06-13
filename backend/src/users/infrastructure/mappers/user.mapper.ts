import { User } from '../../domain/entities/user.entity';
import { UserOrmEntity } from '../persistence/user.orm-entity';

export class UserMapper {
  static toDomain(orm: UserOrmEntity): User {
    const user = new User();
    user.id = orm.id;
    user.email = orm.email;
    user.passwordHash = orm.passwordHash;
    user.name = orm.name;
    user.createdAt = orm.createdAt;
    user.updatedAt = orm.updatedAt;
    return user;
  }

  static toOrm(domain: User): UserOrmEntity {
    const orm = new UserOrmEntity();
    if (domain.id) orm.id = domain.id;
    orm.email = domain.email;
    orm.passwordHash = domain.passwordHash;
    orm.name = domain.name;
    return orm;
  }
}
