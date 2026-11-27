/**
 * Schema database Patungan Ledger.
 *
 * Setelah mengubah file ini:
 *   npm run db:generate   → membuat file migration SQL baru di ./drizzle
 *   npm run db:migrate    → menjalankan migration ke DB
 *
 * Catatan uang: semua kolom uang bertipe `bigint` di DB (invariant #2).
 * Di TypeScript dibaca sebagai `number` (mode: 'number'), aman sampai
 * Number.MAX_SAFE_INTEGER (± 9 kuadriliun rupiah).
 */
import { sql } from 'drizzle-orm';
import {
  bigint,
  bigserial,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

// Helper kecil supaya definisi kolom tidak berulang.
const id = () => bigserial('id', { mode: 'number' }).primaryKey();
const fk = (name: string) => bigint(name, { mode: 'number' });
const money = (name: string) => bigint(name, { mode: 'number' });
const createdAt = () =>
  timestamp('created_at', { withTimezone: true }).notNull().defaultNow();

// ─────────────────────────────────────────────────────────────
// Enum
// ─────────────────────────────────────────────────────────────

/** Saldo normal diturunkan dari tipe: aset & beban = D; utang, ekuitas, pendapatan = K. */
export const accountType = pgEnum('account_type', [
  'aset',
  'utang',
  'ekuitas',
  'pendapatan',
  'beban',
]);

export const journalSource = pgEnum('journal_source', [
  'manual',
  'split_bill',
  'settlement',
  'import',
]);

export const splitMethod = pgEnum('split_method', ['rata', 'per_item', 'manual']);

export const billStatus = pgEnum('bill_status', [
  'OPEN',
  'PARTIALLY_SETTLED',
  'SETTLED',
  'VOID',
]);

// ─────────────────────────────────────────────────────────────
// Level 2: Kontak (teman, tanpa perlu akun aplikasi)
// ─────────────────────────────────────────────────────────────

export const contacts = pgTable(
  'contacts',
  {
    id: id(),
    name: text('name').notNull(),
    /** Tepat satu kontak bernilai true: dirimu sendiri (dibuat oleh seed). */
    isSelf: boolean('is_self').notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [
    unique('contacts_name_unique').on(t.name),
    uniqueIndex('contacts_only_one_self').on(t.isSelf).where(sql`is_self`),
  ],
);

// ─────────────────────────────────────────────────────────────
// Level 1: Ledger inti
// ─────────────────────────────────────────────────────────────

export const accounts = pgTable(
  'accounts',
  {
    id: id(),
    name: text('name').notNull(),
    type: accountType('type').notNull(),
    /** Diisi untuk akun "Piutang: Andi" / "Utang: Andi". NULL untuk akun umum. */
    contactId: fk('contact_id').references(() => contacts.id, {
      onDelete: 'restrict',
    }),
    createdAt: createdAt(),
  },
  (t) => [
    unique('accounts_name_unique').on(t.name),
    // Akun milik kontak hanya masuk akal sebagai piutang (aset) atau utang.
    check(
      'accounts_contact_type',
      sql`contact_id IS NULL OR type IN ('aset', 'utang')`,
    ),
  ],
);

/** HEADER: satu baris per jurnal. Tidak pernah di-UPDATE/DELETE (invariant #3). */
export const journalEntries = pgTable(
  'journal_entries',
  {
    id: id(),
    /** Kapan transaksi TERJADI (tanggal bisnis). */
    entryDate: date('entry_date', { mode: 'string' }).notNull(),
    description: text('description').notNull(),
    source: journalSource('source').notNull(),
    /** Diisi hanya pada jurnal reversal: menunjuk ke jurnal yang dibatalkan. */
    reversesEntryId: fk('reverses_entry_id'),
    /** Kapan jurnal DICATAT ke sistem. */
    createdAt: createdAt(),
  },
  (t) => [
    foreignKey({
      name: 'journal_entries_reverses_fk',
      columns: [t.reversesEntryId],
      foreignColumns: [t.id],
    }).onDelete('restrict'),
    // Satu jurnal hanya boleh di-reverse sekali.
    unique('journal_entries_reversed_once').on(t.reversesEntryId),
    check('journal_entries_not_self', sql`reverses_entry_id <> id`),
  ],
);

/** BARIS: banyak baris per jurnal. */
export const postings = pgTable(
  'postings',
  {
    id: id(),
    journalEntryId: fk('journal_entry_id')
      .notNull()
      .references(() => journalEntries.id, { onDelete: 'restrict' }),
    accountId: fk('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'restrict' }),
    debit: money('debit').notNull().default(0),
    kredit: money('kredit').notNull().default(0),
    memo: text('memo'),
  },
  (t) => [
    // Jawaban D1: tepat satu sisi bernilai positif.
    check(
      'postings_satu_sisi',
      sql`(debit > 0 AND kredit = 0) OR (debit = 0 AND kredit > 0)`,
    ),
    index('postings_journal_entry_id_idx').on(t.journalEntryId),
    index('postings_account_id_idx').on(t.accountId),
  ],
);

// ─────────────────────────────────────────────────────────────
// Level 2: Split bill
// Tabel ini menyimpan KONTEKS (struk, siapa ikut, item).
// Angka "siapa berutang berapa" tetap dihitung dari postings.
// ─────────────────────────────────────────────────────────────

export const bills = pgTable(
  'bills',
  {
    id: id(),
    description: text('description').notNull(),
    billDate: date('bill_date', { mode: 'string' }).notNull(),
    splitMethod: splitMethod('split_method').notNull(),
    /** Siapa yang membayar struk ke kasir. Bisa dirimu (kontak is_self) atau teman. */
    paidByContactId: fk('paid_by_contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),
    /** Akunmu yang dipakai membayar (mis. Rekening Bank). NULL jika teman yang bayar. */
    paymentAccountId: fk('payment_account_id').references(() => accounts.id, {
      onDelete: 'restrict',
    }),
    /** Akun beban untuk bagianmu sendiri (mis. "Pengeluaran: Nongkrong"). */
    expenseAccountId: fk('expense_account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'restrict' }),
    taxAmount: money('tax_amount').notNull().default(0),
    serviceAmount: money('service_amount').notNull().default(0),
    /** Total di struk: sumber kebenaran. */
    totalAmount: money('total_amount').notNull(),
    status: billStatus('status').notNull().default('OPEN'),
    journalEntryId: fk('journal_entry_id')
      .notNull()
      .references(() => journalEntries.id, { onDelete: 'restrict' }),
    /** Jurnal reversal saat tagihan dibatalkan. */
    voidJournalEntryId: fk('void_journal_entry_id').references(
      () => journalEntries.id,
      { onDelete: 'restrict' },
    ),
    createdAt: createdAt(),
  },
  (t) => [
    unique('bills_journal_entry_unique').on(t.journalEntryId),
    unique('bills_void_journal_entry_unique').on(t.voidJournalEntryId),
    check('bills_total_positive', sql`total_amount > 0`),
    check('bills_tax_non_negative', sql`tax_amount >= 0`),
    check('bills_service_non_negative', sql`service_amount >= 0`),
    // Status VOID jika dan hanya jika ada jurnal reversal.
    check(
      'bills_void_has_reversal',
      sql`(status = 'VOID') = (void_journal_entry_id IS NOT NULL)`,
    ),
  ],
);

export const billParticipants = pgTable(
  'bill_participants',
  {
    id: id(),
    billId: fk('bill_id')
      .notNull()
      .references(() => bills.id, { onDelete: 'restrict' }),
    contactId: fk('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),
    /** Input untuk metode 'manual'. NULL untuk metode lain. */
    manualAmount: money('manual_amount'),
    /** Hasil akhir pembagian (termasuk porsi pajak & service). */
    shareAmount: money('share_amount').notNull(),
  },
  (t) => [
    unique('bill_participants_unique').on(t.billId, t.contactId),
    check('bill_participants_share_non_negative', sql`share_amount >= 0`),
    check(
      'bill_participants_manual_non_negative',
      sql`manual_amount IS NULL OR manual_amount >= 0`,
    ),
  ],
);

export const billItems = pgTable(
  'bill_items',
  {
    id: id(),
    billId: fk('bill_id')
      .notNull()
      .references(() => bills.id, { onDelete: 'restrict' }),
    name: text('name').notNull(),
    /** Harga baris item (sudah dikali qty), sebelum pajak & service. */
    amount: money('amount').notNull(),
  },
  (t) => [
    check('bill_items_amount_positive', sql`amount > 0`),
    index('bill_items_bill_id_idx').on(t.billId),
  ],
);

/** Siapa ikut menanggung item apa (untuk metode 'per_item'). */
export const billItemAssignments = pgTable(
  'bill_item_assignments',
  {
    itemId: fk('item_id')
      .notNull()
      .references(() => billItems.id, { onDelete: 'restrict' }),
    participantId: fk('participant_id')
      .notNull()
      .references(() => billParticipants.id, { onDelete: 'restrict' }),
    /** Rasio porsi. 1:1 = sama rata untuk item ini. */
    ratio: integer('ratio').notNull().default(1),
  },
  (t) => [
    primaryKey({ columns: [t.itemId, t.participantId] }),
    check('bill_item_assignments_ratio_positive', sql`ratio > 0`),
  ],
);

// ─────────────────────────────────────────────────────────────
// Level 3: Pelunasan & idempotency
// ─────────────────────────────────────────────────────────────

export const settlements = pgTable(
  'settlements',
  {
    id: id(),
    billId: fk('bill_id')
      .notNull()
      .references(() => bills.id, { onDelete: 'restrict' }),
    contactId: fk('contact_id')
      .notNull()
      .references(() => contacts.id, { onDelete: 'restrict' }),
    amount: money('amount').notNull(),
    /** Akunmu tempat uang masuk/keluar (mis. Rekening Bank). */
    accountId: fk('account_id')
      .notNull()
      .references(() => accounts.id, { onDelete: 'restrict' }),
    settledOn: date('settled_on', { mode: 'string' }).notNull(),
    journalEntryId: fk('journal_entry_id')
      .notNull()
      .references(() => journalEntries.id, { onDelete: 'restrict' }),
    createdAt: createdAt(),
  },
  (t) => [
    unique('settlements_journal_entry_unique').on(t.journalEntryId),
    check('settlements_amount_positive', sql`amount > 0`),
    index('settlements_bill_id_idx').on(t.billId),
  ],
);

/**
 * Penyimpanan Idempotency-Key.
 * response_status/response_body NULL = request dengan key ini masih diproses.
 */
export const idempotencyKeys = pgTable(
  'idempotency_keys',
  {
    endpoint: text('endpoint').notNull(),
    key: text('key').notNull(),
    requestHash: text('request_hash').notNull(),
    responseStatus: integer('response_status'),
    responseBody: jsonb('response_body'),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.endpoint, t.key] })],
);
