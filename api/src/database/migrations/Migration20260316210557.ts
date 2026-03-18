import { Migration } from '@mikro-orm/migrations';

export class Migration20260316210557 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "tattoo_work" ("id" uuid not null, "studio_id" uuid not null, "client_id" uuid not null, "artist_id" uuid null, "description" text not null, "body_area" varchar(255) null, "style" varchar(255) null, "estimated_sessions" int null, "estimated_budget" numeric(10,0) null, "notes" text null, "status" text check ("status" in ('draft', 'quoted', 'scheduled', 'in_progress', 'completed', 'cancelled')) not null default 'draft', "created_by_user_id" uuid not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "tattoo_work_pkey" primary key ("id"));`);

    this.addSql(`alter table "tattoo_work" add constraint "tattoo_work_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);
    this.addSql(`alter table "tattoo_work" add constraint "tattoo_work_client_id_foreign" foreign key ("client_id") references "client" ("id") on update cascade;`);
    this.addSql(`alter table "tattoo_work" add constraint "tattoo_work_artist_id_foreign" foreign key ("artist_id") references "artist_profile" ("id") on update cascade on delete set null;`);
    this.addSql(`alter table "tattoo_work" add constraint "tattoo_work_created_by_user_id_foreign" foreign key ("created_by_user_id") references "user" ("id") on update cascade;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "tattoo_work" cascade;`);
  }

}
