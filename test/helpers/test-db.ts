import { sql } from 'drizzle-orm';
import { createDatabase, type Database } from '../../src/database/database.module.js';

export function createTestDb() {
  try {
    process.loadEnvFile();
  } catch {
    // .env tidak ada: pakai environment variable yang sudah di-set.
  }
  return createDatabase(process.env.DATABASE_URL_TEST!);
}

/** Kosongkan semua tabel dan reset sequence id. Panggil di beforeEach. */
export async function resetDb(db: Database) {
  await db.execute(sql`
    TRUNCATE
      idempotency_keys, settlements, bill_item_assignments, bill_items,
      bill_participants, bills, postings, journal_entries, accounts, contacts
    RESTART IDENTITY CASCADE
  `);
}
