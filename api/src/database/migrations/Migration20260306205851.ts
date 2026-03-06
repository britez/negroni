import { Migration } from '@mikro-orm/migrations';

export class Migration20260306205851 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`create table "user" ("id" uuid not null, "email" varchar(255) not null, "password" varchar(255) not null, "full_name" varchar(255) not null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "user_pkey" primary key ("id"));`);
    this.addSql(`alter table "user" add constraint "user_email_unique" unique ("email");`);

    this.addSql(`create table "studio" ("id" uuid not null, "name" varchar(255) not null, "slug" varchar(255) not null, "founder_id" uuid not null, "plan" text check ("plan" in ('free', 'pro', 'studio', 'enterprise')) not null default 'free', "phone" varchar(255) null, "address" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "studio_pkey" primary key ("id"));`);
    this.addSql(`alter table "studio" add constraint "studio_slug_unique" unique ("slug");`);

    this.addSql(`create table "inventory_item" ("id" uuid not null, "studio_id" uuid not null, "name" varchar(255) not null, "category" varchar(255) null, "quantity" int not null, "unit" varchar(255) null, "low_stock_threshold" int null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "inventory_item_pkey" primary key ("id"));`);

    this.addSql(`create table "client" ("id" uuid not null, "studio_id" uuid not null, "full_name" varchar(255) not null, "email" varchar(255) null, "phone" varchar(255) null, "medical_notes" text null, "tags" text[] null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "client_pkey" primary key ("id"));`);
    this.addSql(`alter table "client" add constraint "client_email_unique" unique ("email");`);

    this.addSql(`create table "studio_membership" ("id" uuid not null, "studio_id" uuid not null, "user_id" uuid not null, "role" text check ("role" in ('founder', 'artist')) not null, "status" text check ("status" in ('pending', 'active', 'suspended')) not null default 'pending', "commission_pct" numeric(10,0) null, "invited_by_id" uuid null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "studio_membership_pkey" primary key ("id"));`);

    this.addSql(`create table "portfolio_item" ("id" uuid not null, "artist_id" uuid not null, "studio_id" uuid not null, "image_url" varchar(255) not null, "style" varchar(255) null, "tags" text[] null, "is_public" boolean not null default false, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "portfolio_item_pkey" primary key ("id"));`);

    this.addSql(`create table "artist_profile" ("id" uuid not null, "user_id" uuid not null, "studio_id" uuid not null, "bio" text null, "styles" text[] null, "avatar_url" varchar(255) null, "is_available" boolean not null default true, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "artist_profile_pkey" primary key ("id"));`);
    this.addSql(`alter table "artist_profile" add constraint "artist_profile_user_id_unique" unique ("user_id");`);

    this.addSql(`create table "appointment" ("id" uuid not null, "studio_id" uuid not null, "artist_id" uuid not null, "client_id" uuid not null, "scheduled_at" timestamptz not null, "duration_min" int not null, "status" text check ("status" in ('pending', 'confirmed', 'in_progress', 'completed', 'cancelled')) not null default 'pending', "deposit_amount" numeric(10,0) null, "total_amount" numeric(10,0) null, "notes" text null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "appointment_pkey" primary key ("id"));`);

    this.addSql(`create table "payment" ("id" uuid not null, "appointment_id" uuid not null, "amount" numeric(10,0) not null, "method" text check ("method" in ('cash', 'card', 'transfer')) not null, "paid_at" timestamptz null, "receipt_url" varchar(255) null, "created_at" timestamptz not null, "updated_at" timestamptz not null, constraint "payment_pkey" primary key ("id"));`);

    this.addSql(`alter table "studio" add constraint "studio_founder_id_foreign" foreign key ("founder_id") references "user" ("id") on update cascade;`);

    this.addSql(`alter table "inventory_item" add constraint "inventory_item_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);

    this.addSql(`alter table "client" add constraint "client_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);

    this.addSql(`alter table "studio_membership" add constraint "studio_membership_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);
    this.addSql(`alter table "studio_membership" add constraint "studio_membership_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade;`);
    this.addSql(`alter table "studio_membership" add constraint "studio_membership_invited_by_id_foreign" foreign key ("invited_by_id") references "user" ("id") on update cascade on delete set null;`);

    this.addSql(`alter table "portfolio_item" add constraint "portfolio_item_artist_id_foreign" foreign key ("artist_id") references "user" ("id") on update cascade;`);
    this.addSql(`alter table "portfolio_item" add constraint "portfolio_item_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);

    this.addSql(`alter table "artist_profile" add constraint "artist_profile_user_id_foreign" foreign key ("user_id") references "user" ("id") on update cascade;`);
    this.addSql(`alter table "artist_profile" add constraint "artist_profile_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);

    this.addSql(`alter table "appointment" add constraint "appointment_studio_id_foreign" foreign key ("studio_id") references "studio" ("id") on update cascade;`);
    this.addSql(`alter table "appointment" add constraint "appointment_artist_id_foreign" foreign key ("artist_id") references "user" ("id") on update cascade;`);
    this.addSql(`alter table "appointment" add constraint "appointment_client_id_foreign" foreign key ("client_id") references "client" ("id") on update cascade;`);

    this.addSql(`alter table "payment" add constraint "payment_appointment_id_foreign" foreign key ("appointment_id") references "appointment" ("id") on update cascade;`);
  }

}
