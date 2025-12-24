import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { DataSource, EntityManager } from 'typeorm';

@Injectable()
export class DBTransactionService {
  private readonly managerKey = 'entityManager';

  constructor(
    private readonly dataSource: DataSource,
    private readonly cls: ClsService,
  ) {}

  async runInTransaction<T>(fn: (em: EntityManager) => Promise<T>): Promise<T> {
    const qr = this.dataSource.createQueryRunner();
    await qr.connect();
    await qr.startTransaction();
    try {
      return await this.cls.run(async () => {
        this.cls.set(this.managerKey, qr.manager);
        try {
          const result = await fn(qr.manager);
          await qr.commitTransaction();
          return result;
        } catch (err) {
          await qr.rollbackTransaction();
          throw err;
        } finally {
          // Cleanup must happen while CLS context is active
          this.cls.set(this.managerKey, undefined);
        }
      });
    } finally {
      await qr.release();
    }
  }
}
