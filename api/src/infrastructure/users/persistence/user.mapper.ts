import { User } from '@/domain/users/user.entity';
import { UserOrmEntity } from './entities/user-orm.entity';

export class UserMapper {
  static toDomain(orm: UserOrmEntity): User {
    return new User(
      orm.id,
      orm.email,
      orm.password,
      orm.fullName,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: User): UserOrmEntity {
    const orm = new UserOrmEntity();
    orm.id = domain.id;
    orm.email = domain.email;
    orm.password = domain.password;
    orm.fullName = domain.fullName;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
