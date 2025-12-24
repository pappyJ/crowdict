import { MigrationInterface, QueryRunner } from "typeorm";

export class AddProfileFieldsAndOtpEmail1766381348688 implements MigrationInterface {
    name = 'AddProfileFieldsAndOtpEmail1766381348688'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "first_name" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "last_name" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "middle_name" character varying(100)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "address" json`);
        await queryRunner.query(`ALTER TABLE "users" ADD "pending_email" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "users" ADD "pending_phone" character varying(20)`);
        await queryRunner.query(`ALTER TABLE "otps" ADD "email" character varying(255)`);
        await queryRunner.query(`ALTER TABLE "otps" ALTER COLUMN "phone" DROP NOT NULL`);
        await queryRunner.query(`CREATE INDEX "IDX_9bd09e59708ea02bb49081961c" ON "otps" ("email") `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP INDEX "public"."IDX_9bd09e59708ea02bb49081961c"`);
        await queryRunner.query(`ALTER TABLE "otps" ALTER COLUMN "phone" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "otps" DROP COLUMN "email"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "pending_phone"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "pending_email"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "address"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "middle_name"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "last_name"`);
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "first_name"`);
    }

}
