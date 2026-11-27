import { Inject, Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DRIZZLE, type Database } from '../database/database.module.js';
import { accounts, journalEntries, postings } from '../database/schema.js';
import type { CreateAccountDto } from './dto/create-account.dto.js';
import type { AccountBalance } from './ledger.types.js';

@Injectable()
export class AccountsService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  async create(dto: CreateAccountDto) {
    const [account] = await this.db.insert(accounts).values(dto).returning();
    return account;
  }

  findAll() {
    return this.db.select().from(accounts).orderBy(asc(accounts.id));
  }

  async findOne(id: number) {
    const [account] = await this.db.select().from(accounts).where(eq(accounts.id, id));
    if (!account) throw new NotFoundException(`Akun ${id} tidak ditemukan`);
    return account;
  }

  /** Riwayat baris jurnal yang menyentuh akun ini, urut kronologis. */
  async getPostings(accountId: number) {
    await this.findOne(accountId);
    return this.db
      .select({
        postingId: postings.id,
        journalEntryId: journalEntries.id,
        entryDate: journalEntries.entryDate,
        description: journalEntries.description,
        debit: postings.debit,
        kredit: postings.kredit,
        memo: postings.memo,
      })
      .from(postings)
      .innerJoin(journalEntries, eq(postings.journalEntryId, journalEntries.id))
      .where(eq(postings.accountId, accountId))
      .orderBy(asc(journalEntries.entryDate), asc(journalEntries.id));
  }

  /**
   * TODO(kamu): hitung saldo akun dari postings (kriteria Level 1).
   *
   * Petunjuk:
   * - Saldo TIDAK disimpan di kolom mana pun. Hitung dari SUM(debit) dan SUM(kredit).
   * - Gunakan normalBalanceOf() untuk menentukan arah: saldo aset = D − K, saldo utang = ?
   * - Akun yang belum punya posting: SUM menghasilkan NULL, bukan 0. Tangani itu.
   * - Drizzle: lihat `sum()` dan `sql<number>` di drizzle-orm. Hasil SUM bigint dari
   *   PostgreSQL datang sebagai STRING. Kenapa? Bagaimana mengubahnya ke number dengan aman?
   */
  async getBalance(accountId: number): Promise<AccountBalance> {
    await this.findOne(accountId);
    throw new NotImplementedException('TODO(kamu): AccountsService.getBalance');
  }
}
