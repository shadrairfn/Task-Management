import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma';
import { PrismaBetterSqlite3 } from '@prisma/adapter-better-sqlite3';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private static getAdapter() {
    const dbUrl = process.env.DATABASE_URL!;
    const dbPath = dbUrl.replace(/^file:/, '');
    return new PrismaBetterSqlite3({ url: dbPath });
  }

  constructor() {
    super({
      adapter: PrismaService.getAdapter(),
    });
  }

  async onModuleInit() {}

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
