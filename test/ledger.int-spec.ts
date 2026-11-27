import { createTestDb, resetDb } from './helpers/test-db.js';
import { accounts } from '../src/database/schema.js';

const { db, pool } = createTestDb();

beforeEach(async () => {
  await resetDb(db);
});

afterAll(async () => {
  await pool.end();
});

describe('Setup DB test', () => {
  it('terhubung ke PostgreSQL dan migration sudah diterapkan', async () => {
    const rows = await db.select().from(accounts);
    expect(rows).toEqual([]);
  });
});

// Petunjuk: buat Nest testing module, atau panggil LedgerService langsung:
//   const ledger = new LedgerService(db);

describe('Level 1: constraint postings (latihan D1)', () => {
  it.todo('baris a (debit saja) diterima');
  it.todo('baris b (debit 0, kredit 0) ditolak oleh postings_satu_sisi');
  it.todo('baris c (debit dan kredit terisi) ditolak');
  it.todo('baris d (debit negatif) ditolak');
  it.todo('account_id yang tidak ada ditolak oleh foreign key');
});

describe('Level 1: LedgerService.createJournalEntry', () => {
  it.todo('jurnal tidak seimbang ditolak SEBELUM menyentuh DB');
  it.todo('jurnal dengan kurang dari 2 baris ditolak');
  it.todo('jika satu baris gagal disimpan, header jurnal juga tidak tersimpan (transaksi)');
  it.todo('saldo akun dihitung dari postings');
  it.todo('reversal membuat jurnal baru; jurnal lama tidak berubah');
  it.todo('jurnal yang sama tidak bisa di-reverse dua kali');
});

describe('Level 1: boss fight', () => {
  it.todo('1.000 jurnal acak seimbang → total debit sistem = total kredit sistem');
});
