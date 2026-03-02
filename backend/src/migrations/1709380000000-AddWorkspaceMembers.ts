import { MigrationInterface, QueryRunner } from "typeorm";

export class AddWorkspaceMembers1709380000000 implements MigrationInterface {
    name = 'AddWorkspaceMembers1709380000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // Create enum type for roles
        await queryRunner.query(`
            CREATE TYPE "workspace_role_enum" AS ENUM ('owner', 'admin', 'editor', 'viewer')
        `);

        // Create workspace_members table
        await queryRunner.query(`
            CREATE TABLE "workspace_members" (
                "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
                "workspace_id" uuid NOT NULL,
                "user_id" uuid NOT NULL,
                "role" "workspace_role_enum" NOT NULL DEFAULT 'viewer',
                "joined_at" TIMESTAMP NOT NULL DEFAULT now(),
                CONSTRAINT "UQ_workspace_member" UNIQUE ("workspace_id", "user_id"),
                CONSTRAINT "PK_workspace_members" PRIMARY KEY ("id")
            )
        `);

        // Add foreign keys
        await queryRunner.query(`
            ALTER TABLE "workspace_members"
            ADD CONSTRAINT "FK_member_workspace"
            FOREIGN KEY ("workspace_id")
            REFERENCES "workspaces"("id")
            ON DELETE CASCADE
        `);

        await queryRunner.query(`
            ALTER TABLE "workspace_members"
            ADD CONSTRAINT "FK_member_user"
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
        `);

        // Create indexes
        await queryRunner.query(`CREATE INDEX "IDX_member_workspace" ON "workspace_members" ("workspace_id")`);
        await queryRunner.query(`CREATE INDEX "IDX_member_user" ON "workspace_members" ("user_id")`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "workspace_members"`);
        await queryRunner.query(`DROP TYPE "workspace_role_enum"`);
    }
}
