/**
 * Data awal: kontak "Saya" dan akun-akun dasar.
 * Jalankan: npm run db:seed  (aman dijalankan berulang kali)
 *
 * Seed ini sengaja TIDAK membuat jurnal. Saldo awal rekening dicatat
 * lewat jurnal (Rekening Bank D / Ekuitas: Saldo Awal K) memakai
 * endpoint POST /journal-entries setelah logikanya kamu tulis.
 */
import { createDatabase } from './database.module.js';
import { accounts, contacts } from './schema.js';

try {
  process.loadEnvFile();
} catch {
  // .env tidak ada: pakai environment variable yang sudah di-set.
}

const { db, pool } = createDatabase(process.env.DATABASE_URL!);

await db
  .insert(contacts)
  .values({ name: 'Saya', isSelf: true })
  .onConflictDoNothing();

await db
  .insert(accounts)
  .values([
    { name: 'Rekening Bank', type: 'aset' },
    { name: 'E-wallet', type: 'aset' },
    { name: 'Kas Tunai', type: 'aset' },
    { name: 'Ekuitas: Saldo Awal', type: 'ekuitas' },
    { name: 'Pengeluaran: Nongkrong', type: 'beban' },
    { name: 'Pengeluaran: Makan', type: 'beban' },
  ])
  .onConflictDoNothing();

const rows = await db.select().from(accounts);
console.table(rows.map(({ id, name, type }) => ({ id, name, type })));

await pool.end();
