import { Migration } from '@mikro-orm/migrations';

export class Migration20260308000000 extends Migration {

  override async up(): Promise<void> {
    // 1. Drop the old global unique constraint on client.email
    this.addSql(`alter table "client" drop constraint if exists "client_email_unique";`);

    // 2. Add linked_user_id (nullable FK → user)
    this.addSql(`
      alter table "client"
        add column "linked_user_id" uuid null,
        add constraint "client_linked_user_id_foreign"
          foreign key ("linked_user_id") references "user" ("id")
          on update cascade on delete set null;
    `);

    // 3. Add created_by_user_id (not null FK → user)
    //    Uses a temporary default so existing rows don't violate NOT NULL.
    //    After backfill the default is dropped — safe for fresh databases.
    this.addSql(`
      alter table "client"
        add column "created_by_user_id" uuid null;
    `);
    this.addSql(`
      update "client" c
        set "created_by_user_id" = s."founder_id"
        from "studio" s
        where s."id" = c."studio_id";
    `);
    this.addSql(`alter table "client" alter column "created_by_user_id" set not null;`);
    this.addSql(`
      alter table "client"
        add constraint "client_created_by_user_id_foreign"
          foreign key ("created_by_user_id") references "user" ("id")
          on update cascade;
    `);

    // 4. Create composite unique index: one email per studio (NULLs excluded)
    this.addSql(`
      create unique index "client_studio_id_email_unique"
        on "client" ("studio_id", "email")
        where "email" is not null;
    `);
  }

  override async down(): Promise<void> {
    this.addSql(`drop index if exists "client_studio_id_email_unique";`);

    this.addSql(`alter table "client" drop constraint if exists "client_created_by_user_id_foreign";`);
    this.addSql(`alter table "client" drop column if exists "created_by_user_id";`);

    this.addSql(`alter table "client" drop constraint if exists "client_linked_user_id_foreign";`);
    this.addSql(`alter table "client" drop column if exists "linked_user_id";`);

    this.addSql(`alter table "client" add constraint "client_email_unique" unique ("email");`);
  }

}
