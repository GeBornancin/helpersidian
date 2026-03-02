import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialMigration1709370000000 implements MigrationInterface {
    name = 'InitialMigration1709370000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create users table
        await queryRunner.query(`
            CREATE TABLE "users" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "email" character varying NOT NULL,
                "password_hash" character varying NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_user_email" UNIQUE ("email"),
                CONSTRAINT "PK_users" PRIMARY KEY ("id")
            )
        `);

        // Create workspaces table
        await queryRunner.query(`
            CREATE TABLE "workspaces" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "name" character varying NOT NULL,
                "owner_id" uuid NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_workspaces" PRIMARY KEY ("id")
            )
        `);

        // Create notes table
        await queryRunner.query(`
            CREATE TABLE "notes" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "title" character varying NOT NULL,
                "content" text NOT NULL,
                "workspace_id" uuid NOT NULL,
                "created_by" uuid NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_notes" PRIMARY KEY ("id")
            )
        `);

        // Create files table
        await queryRunner.query(`
            CREATE TABLE "files" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "filename" character varying NOT NULL,
                "mimetype" character varying NOT NULL,
                "path" character varying NOT NULL,
                "note_id" uuid NOT NULL,
                "uploaded_by" uuid NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_files" PRIMARY KEY ("id")
            )
        `);

        // Create ai_summaries table
        await queryRunner.query(`
            CREATE TABLE "ai_summaries" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "note_id" uuid NOT NULL,
                "summary_text" text NOT NULL,
                "created_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "PK_ai_summaries" PRIMARY KEY ("id")
            )
        `);

        // Add foreign keys
        await queryRunner.query(`
            ALTER TABLE "workspaces" 
            ADD CONSTRAINT "FK_workspace_owner" 
            FOREIGN KEY ("owner_id") 
            REFERENCES "users"("id") 
            ON DELETE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "notes" 
            ADD CONSTRAINT "FK_note_workspace" 
            FOREIGN KEY ("workspace_id") 
            REFERENCES "workspaces"("id") 
            ON DELETE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "files" 
            ADD CONSTRAINT "FK_file_note" 
            FOREIGN KEY ("note_id") 
            REFERENCES "notes"("id") 
            ON DELETE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "ai_summaries" 
            ADD CONSTRAINT "FK_summary_note" 
            FOREIGN KEY ("note_id") 
            REFERENCES "notes"("id") 
            ON DELETE CASCADE
        `);

        // Create indexes
        await queryRunner.query(`CREATE INDEX "IDX_workspace_owner" ON "workspaces" ("owner_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_note_workspace" ON "notes" ("workspace_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_file_note" ON "files" ("note_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_summary_note" ON "ai_summaries" ("note_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "ai_summaries"`);
        await queryRunner.query(`DROP TABLE "files"`);
        await queryRunner.query(`DROP TABLE "notes"`);
        await queryRunner.query(`DROP TABLE "workspaces"`);
        await queryRunner.query(`DROP TABLE "users"`);
    }
}
