# MikroORM — Entity & Migration Patterns

## forRootAsync — driver placement (critical)

`driver: PostgreSqlDriver` must appear in **two places** or the server will crash:

```ts
MikroOrmModule.forRootAsync({
  driver: PostgreSqlDriver,           // ← 1. root level: @mikro-orm/nestjs token resolution
  useFactory: (config) => ({
    driver: PostgreSqlDriver,         // ← 2. inside useFactory: MikroORM Configuration init
    host: '...',
    // ...
  }),
  inject: [ConfigService],
})
```

Missing the root-level `driver` → `"No driver specified"` error on startup.
Missing the `useFactory` `driver` → same error from `Configuration.validateOptions`.

---

## forFeature — correct usage

```ts
// ✅ Correct — no exports, use XxxOrmEntity suffix
@Module({
  imports: [MikroOrmModule.forFeature([ClientOrmEntity])],
  providers: [
    { provide: CLIENT_REPOSITORY, useClass: MikroOrmClientRepository },
    CreateClientUseCase,
  ],
  controllers: [ClientsController],
})
export class ClientsModule {}

// ❌ Wrong — causes UnknownExportException
@Module({
  imports: [MikroOrmModule.forFeature([ClientOrmEntity])],
  exports: [MikroOrmModule],  // ❌ never do this
})
export class ClientsModule {}
```

---

## em.create() — always pass createdAt/updatedAt

Under strict TypeScript, `em.create()` requires all non-optional fields:

```ts
// ✅ Correct
const now = new Date();
const entity = this.em.create(MyEntity, {
  field: value,
  createdAt: now,
  updatedAt: now,
});

// ❌ Wrong — TS error under strict mode: missing createdAt/updatedAt
const entity = this.em.create(MyEntity, { field: value });
```

---

## Primary keys — always crypto.randomUUID()

```ts
// ✅ Correct — Node.js 16+ native, no package needed
@PrimaryKey()
id: string = crypto.randomUUID();

// ❌ Wrong — uuid package causes @types/uuid conflict
import { v4 as uuidv4 } from 'uuid';
id: string = uuidv4();

// ❌ Wrong — TypeORM pattern, not MikroORM
@PrimaryGeneratedColumn('uuid')
id: string;
```

---

## ORM entity vs Domain entity — key difference

Negroni uses Hexagonal Architecture. **Domain entities** and **ORM entities** are separate classes:

```
Domain entity:  src/<module>/domain/<entity>.entity.ts
                - Pure TypeScript, extends DomainEntity
                - Zero @mikro-orm decorators, zero @ApiProperty
                - Used by: use cases, repository ports

ORM entity:     src/<module>/infrastructure/persistence/entities/<entity>-orm.entity.ts
                - Has @Entity, @PrimaryKey, @Property, @ManyToOne etc.
                - Name suffix: XxxOrmEntity
                - Used by: MikroOrmXxxRepository, registered in forFeature([...])
                - NEVER imported by domain/ or application/ layers

Mapper:         src/<module>/infrastructure/persistence/<entity>.mapper.ts
                - Static toDomain(orm: XxxOrmEntity): XxxDomain
                - Static toOrm(domain: XxxDomain): XxxOrmEntity
                - Bridge between layers
```

```ts
// Domain entity (NO ORM decorators)
export class Client extends DomainEntity {
  constructor(
    id: string,
    public readonly studioId: string,
    public fullName: string,
    createdAt: Date,
    updatedAt: Date,
  ) { super(id, createdAt, updatedAt); }
}

// ORM entity (ALL @mikro-orm decorators here)
@Entity({ tableName: 'client' })
export class ClientOrmEntity {
  @PrimaryKey({ type: 'uuid' })
  id!: string;

  @Property()
  studioId!: string;

  @Property()
  fullName!: string;

  @Property()
  createdAt!: Date;

  @Property({ onUpdate: () => new Date() })
  updatedAt!: Date;
}
```

---

## Relationships

```ts
// ManyToOne (many clients → one studio)
@ManyToOne(() => Studio)
studio!: Studio;

@Property()
studioId!: string;

// OneToMany (one studio → many clients)
@OneToMany(() => Client, (c) => c.studio)
clients = new Collection<Client>(this);

// ManyToMany
@ManyToMany(() => Style, (s) => s.artists, { owner: true })
styles = new Collection<Style>(this);
```

---

## Migrations workflow

```bash
# From api/ directory:

# 1. Generate initial migration (first time, from scratch)
pnpm mikro-orm migration:create --initial

# 2. After changing entities, generate incremental migration
pnpm mikro-orm migration:create

# 3. Apply pending migrations
pnpm mikro-orm migration:up

# 4. Check migration status
pnpm mikro-orm migration:status
```

Migration files are generated at `src/database/migrations/` and compiled to `dist/database/migrations/`.

---

## Querying patterns

```ts
// Find all by studioId (always scope by tenant)
await this.em.find(Client, { studioId });

// Find one or throw NotFoundException
const client = await this.em.findOne(Client, { id, studioId });
if (!client) throw new NotFoundException(`Client ${id} not found`);

// Find with relations loaded
const client = await this.em.findOne(Client, { id }, { populate: ['appointments'] });

// Pagination
const [items, total] = await this.em.findAndCount(Client, { studioId }, {
  limit: 20,
  offset: 0,
  orderBy: { createdAt: 'DESC' },
});

// Update via assign
this.em.assign(entity, { field: newValue, updatedAt: new Date() });
await this.em.flush();

// Delete
await this.em.removeAndFlush(entity);
```
