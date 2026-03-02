import { MigrationInterface, QueryRunner } from "typeorm";

export class AddNoteType1709390000000 implements MigrationInterface {
    name = 'AddNoteType1709390000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "notes" ADD COLUMN "type" varchar NOT NULL DEFAULT 'text'
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "notes" DROP COLUMN "type"
        `);
    }
}
