import { Migration } from '@mikro-orm/migrations';

export class Migration20260320114344 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "studio_availability" ("id" uuid not null, "studio_id" uuid not null, "schedule" jsonb not null, "default_block_min" int not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "studio_availability_pkey" primary key ("id"));`);
    this.addSql(`alter table "studio_availability" add constraint "studio_availability_studio_id_unique" unique ("studio_id");`);

    this.addSql(`alter table "studio_availability" add constraint "studio_availability_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "studio_availability" cascade;`);
  }

}
