import {
  Global,
  Inject,
  Module,
  OnApplicationShutdown,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle, NodePgDatabase } from 'drizzle-orm/node-postgres';
import pg from 'pg';
import * as schema from './schema.js';

/** Token injeksi. Pakai: `@Inject(DRIZZLE) private readonly db: Database` */
export const DRIZZLE = Symbol('DRIZZLE');
const DB_CONNECTION = Symbol('DB_CONNECTION');

export type Database = NodePgDatabase<typeof schema>;

/**
 * Tipe untuk "koneksi biasa ATAU transaksi yang sedang berjalan".
 * Method yang menerima `DbOrTx` bisa dipanggil di dalam transaksi milik
 * pemanggil, sehingga beberapa operasi tersimpan semua atau tidak sama sekali.
 */
export type DbOrTx = Database | Parameters<Parameters<Database['transaction']>[0]>[0];

export function createDatabase(url: string): { db: Database; pool: pg.Pool } {
  const pool = new pg.Pool({ connectionString: url });
  return { db: drizzle({ client: pool, schema }), pool };
}

/**
 * Catatan: pg.Pool sengaja TIDAK didaftarkan langsung sebagai provider.
 * @nestjs/observe membungkus method setiap provider, termasuk properti
 * `Pool.Promise`, sehingga `new this.Promise(...)` di dalam driver pg gagal
 * ("Promise constructor cannot be invoked without 'new'").
 * Dibungkus dalam objek biasa { db, pool }, pool tidak ikut di-instrument.
 */
@Global()
@Module({
  providers: [
    {
      provide: DB_CONNECTION,
      inject: [ConfigService],
      useFactory: (config: ConfigService) =>
        createDatabase(config.getOrThrow<string>('DATABASE_URL')),
    },
    {
      provide: DRIZZLE,
      inject: [DB_CONNECTION],
      useFactory: (conn: { db: Database }): Database => conn.db,
    },
  ],
  exports: [DRIZZLE],
})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(@Inject(DB_CONNECTION) private readonly conn: { pool: pg.Pool }) {}

  async onApplicationShutdown() {
    await this.conn.pool.end();
  }
}
