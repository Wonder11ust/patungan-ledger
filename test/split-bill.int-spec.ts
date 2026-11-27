import { createTestDb, resetDb } from './helpers/test-db.js';

const { db, pool } = createTestDb();

beforeEach(async () => {
  await resetDb(db);
});

afterAll(async () => {
  await pool.end();
});

describe('Level 2: BillsService.create', () => {
  it.todo('membuat tagihan otomatis membuat jurnal yang seimbang');
  it.todo('teman yang membayar → saya tercatat berutang (akun utang)');
  it.todo('jika insert bill gagal, jurnalnya juga batal (transaksi)');
});

describe('Level 2: ContactsService', () => {
  it.todo('membuat kontak sekaligus akun Piutang dan Utang-nya');
  it.todo('getBalances: siapa berutang berapa ke saya');
});

describe('Level 3: pelunasan & pembatalan', () => {
  it.todo('request pelunasan dikirim 5× dengan key sama → hanya 1 jurnal');
  it.todo('key sama + payload beda → ditolak 422');
  it.todo('setelah VOID, saldo piutang kembali seperti sebelum tagihan dibuat');
  it.todo('boss fight: klien timeout dan kirim ulang 10× → uang tercatat masuk sekali');
});
