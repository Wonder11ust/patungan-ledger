import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { createDatabase } from '../../src/database/database.module.js';

/** Dijalankan sekali sebelum semua test integrasi: migrasi DB test ke schema terbaru. */
export default async function setup() {
  try {
    process.loadEnvFile();
  } catch {
    // .env tidak ada: pakai environment variable yang sudah di-set.
  }
  const url = process.env.DATABASE_URL_TEST;
  if (!url) throw new Error('DATABASE_URL_TEST belum di-set (lihat .env.example)');

  const { db, pool } = createDatabase(url);
  try {
    await migrate(db, { migrationsFolder: './drizzle' });
  } finally {
    await pool.end();
  }
}
