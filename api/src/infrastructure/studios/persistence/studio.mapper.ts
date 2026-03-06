import { Studio, StudioMembership } from '@/domain/studios/studio.entity';
import { StudioOrmEntity, StudioPlan } from './entities/studio-orm.entity';
import { StudioMembershipOrmEntity } from './entities/studio-membership-orm.entity';
import { StudioRole } from '@/common/enums/studio-role.enum';

export class StudioMapper {
  static toDomain(orm: StudioOrmEntity): Studio {
    return new Studio(
      orm.id,
      orm.name,
      orm.slug,
      orm.founderId,
      orm.plan,
      orm.phone,
      orm.address,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: Studio): StudioOrmEntity {
    const orm = new StudioOrmEntity();
    orm.id = domain.id;
    orm.name = domain.name;
    orm.slug = domain.slug;
    orm.founderId = domain.founderId;
    orm.plan = domain.plan;
    orm.phone = domain.phone;
    orm.address = domain.address;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}

export class StudioMembershipMapper {
  static toDomain(orm: StudioMembershipOrmEntity): StudioMembership {
    return new StudioMembership(
      orm.id,
      orm.studioId,
      orm.userId,
      orm.role as StudioRole,
      orm.status,
      orm.commissionPct,
      orm.invitedById,
      orm.createdAt,
      orm.updatedAt,
    );
  }

  static toOrm(domain: StudioMembership): StudioMembershipOrmEntity {
    const orm = new StudioMembershipOrmEntity();
    orm.id = domain.id;
    orm.studioId = domain.studioId;
    orm.userId = domain.userId;
    orm.role = domain.role;
    orm.status = domain.status;
    orm.commissionPct = domain.commissionPct;
    orm.invitedById = domain.invitedById;
    orm.createdAt = domain.createdAt;
    orm.updatedAt = domain.updatedAt;
    return orm;
  }
}
