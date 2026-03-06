import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { IUserRepository } from '@/domain/users/user.repository.port';
import { User } from '@/domain/users/user.entity';
import { UserOrmEntity } from './entities/user-orm.entity';
import { UserMapper } from './user.mapper';

@Injectable()
export class MikroOrmUserRepository implements IUserRepository {
  constructor(private readonly em: EntityManager) {}

  async findById(id: string): Promise<User | null> {
    const orm = await this.em.findOne(UserOrmEntity, { id });
    return orm ? UserMapper.toDomain(orm) : null;
  }

  async findByEmail(email: string): Promise<User | null> {
    const orm = await this.em.findOne(UserOrmEntity, { email });
    return orm ? UserMapper.toDomain(orm) : null;
  }

  async save(user: User): Promise<User> {
    const existing = await this.em.findOne(UserOrmEntity, { id: user.id });
    if (existing) {
      this.em.assign(existing, {
        email: user.email,
        password: user.password,
        fullName: user.fullName,
        updatedAt: user.updatedAt,
      });
      await this.em.flush();
      return UserMapper.toDomain(existing);
    }
    const orm = UserMapper.toOrm(user);
    await this.em.persistAndFlush(orm);
    return UserMapper.toDomain(orm);
  }
}
