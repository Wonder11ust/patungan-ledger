import { Inject, Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { asc, eq } from 'drizzle-orm';
import { DRIZZLE, type Database, type DbOrTx } from '../database/database.module.js';
import { accounts, contacts } from '../database/schema.js';
import type { CreateContactDto } from './dto/create-contact.dto.js';

export interface ContactBalance {
  contactId: number;
  name: string;
  /** Positif = dia berutang ke saya. Negatif = saya berutang ke dia. */
  netAmount: number;
}

@Injectable()
export class ContactsService {
  constructor(@Inject(DRIZZLE) private readonly db: Database) {}

  /**
   * TODO(kamu): buat kontak beserta akun-akunnya (Level 2:
   * "Setiap kontak punya akun piutang/utang sendiri").
   *
   * Petunjuk:
   * - Kontak + "Piutang: <nama>" (tipe?) + "Utang: <nama>" (tipe?) dibuat dalam SATU transaksi.
   *   Apa yang terjadi kalau kontak tersimpan tapi pembuatan akunnya gagal?
   * - Isi accounts.contactId supaya akun bisa dicari dari kontak.
   * - Nama akun harus unik (accounts_name_unique). Apa yang terjadi kalau ada dua teman bernama "Andi"?
   */
  async create(dto: CreateContactDto) {
    void dto;
    throw new NotImplementedException('TODO(kamu): ContactsService.create');
  }

  findAll() {
    return this.db.select().from(contacts).orderBy(asc(contacts.id));
  }

  async findOne(id: number, tx: DbOrTx = this.db) {
    const [contact] = await tx.select().from(contacts).where(eq(contacts.id, id));
    if (!contact) throw new NotFoundException(`Kontak ${id} tidak ditemukan`);
    return contact;
  }

  /** Akun-akun milik kontak (piutang & utang). */
  findAccounts(contactId: number, tx: DbOrTx = this.db) {
    return tx.select().from(accounts).where(eq(accounts.contactId, contactId));
  }

  async findSelf(tx: DbOrTx = this.db) {
    const [self] = await tx.select().from(contacts).where(eq(contacts.isSelf, true));
    if (!self) throw new NotFoundException('Kontak "Saya" belum ada. Jalankan: npm run db:seed');
    return self;
  }

  /**
   * TODO(kamu): "siapa berutang berapa ke saya" (kriteria Level 2).
   *
   * Petunjuk:
   * - Jawabannya dari SALDO akun piutang & utang setiap kontak (postings),
   *   BUKAN dari tabel bills/settlements.
   * - netAmount = saldo piutang − saldo utang. Kenapa dikurangi?
   * - Bisa satu query dengan GROUP BY contact, atau pakai AccountsService.getBalance per akun.
   *   Mana yang lebih baik kalau kontakmu ada 200? (petunjuk: N+1 query)
   */
  async getBalances(): Promise<ContactBalance[]> {
    throw new NotImplementedException('TODO(kamu): ContactsService.getBalances');
  }
}
