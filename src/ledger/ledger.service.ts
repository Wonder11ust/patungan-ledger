import { Inject, Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DRIZZLE, type Database, type DbOrTx } from '../database/database.module.js';
import { accounts, journalEntries, postings } from '../database/schema.js';
import { normalBalanceOf, type JournalEntryInput, type PostingInput } from './ledger.types.js';
import { line } from 'drizzle-orm/pg-core';
import { validateJournal } from '../journal-validator.js';

/**
 * Satu-satunya pintu untuk MENULIS ke ledger.
 * Tidak ada method update/delete jurnal di sini (invariant #3).
 */
@Injectable()
export class LedgerService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) { }

  /**
   * TODO(kamu): validasi dan simpan satu jurnal beserta semua barisnya.
   *
   * Yang harus dijaga:
   * 1. Validasi SEBELUM menyentuh DB (kriteria Level 1):
   *    - minimal berapa baris?
   *    - setiap baris tepat satu sisi > 0 (aturan D1-mu; DB juga menjaganya lewat CHECK)
   *    - Σ debit = Σ kredit (DB TIDAK bisa menjaga ini lewat CHECK)
   *    - semua angka integer aman (Number.isSafeInteger)
   *    Lempar error apa? Lihat BadRequestException / UnprocessableEntityException.
   * 2. Header dan semua baris tersimpan dalam SATU transaksi:
   *    - jika `tx` diberikan, pemanggil sudah membuka transaksi → pakai itu.
   *    - jika tidak, buka transaksi sendiri: this.db.transaction(async (tx) => { ... })
   *    Pertanyaan: kenapa method ini perlu menerima `tx` dari luar? (petunjuk: split bill)
   * 3. Urutan insert: header dulu (.returning() untuk dapat id), lalu baris.
   *
   * Kembalikan: header + baris yang tersimpan.
   */
  async createJournalEntry(input: JournalEntryInput, tx?: DbOrTx) {
    validateJournal(input);
    if (tx != null) {
      console.log('cabang if:memakai transaksi dari pemanggil');
      return await this.insertJournal(input, tx);
    } else {
      console.log('cabang else:membuka transaksi baru');
      return this.db.transaction((newTx) => this.insertJournal(input, newTx))
    }

  }

  private async insertJournal(input: JournalEntryInput, tx: DbOrTx) {
    const [entry] = await tx
      .insert(journalEntries)
      .values({
        entryDate: input.entryDate,
        description: input.description,
        source: input.source,
        reversesEntryId: input.reversesEntryId
      })
      .returning();

    const lines = await tx
      .insert(postings)
      .values(
        input.postings.map((p) => ({
          journalEntryId: entry.id,
          accountId: p.accountId,
          debit: p.debit,
          kredit: p.kredit,
          memo: p.memo,
        })),
      )
      .returning();

    return { ...entry, postings: lines }
  }

  async findJournalEntry(id: number, tx: DbOrTx = this.db) {
    const [entry] = await tx.select().from(journalEntries).where(eq(journalEntries.id, id));
    if (!entry) throw new NotFoundException(`Jurnal ${id} tidak ditemukan`);

    const lines = await tx
      .select()
      .from(postings)
      .where(eq(postings.journalEntryId, id))
      .orderBy(asc(postings.id));

    return { ...entry, postings: lines };
  }

  /**
   * TODO(kamu): batalkan jurnal dengan membuat jurnal REVERSAL (invariant #3).
   *
   * Petunjuk:
   * - Jurnal lama tidak disentuh sama sekali.
   * - Jurnal baru: setiap baris dibalik (debit ↔ kredit), reversesEntryId = id lama.
   * - Gunakan createJournalEntry() supaya validasi tetap lewat satu pintu.
   * - Apa yang terjadi kalau jurnal yang sama di-reverse dua kali? Lihat constraint
   *   journal_entries_reversed_once di schema.ts.
   * - Bolehkah me-reverse jurnal yang dirinya sendiri adalah reversal?
   */
  async reverseJournalEntry(
    id: number,
    input: { entryDate: string; description?: string },
    tx?: DbOrTx,
  ) {
    void id;
    void input;
    void tx;
    throw new NotImplementedException('TODO(kamu): LedgerService.reverseJournalEntry');
  }
}
