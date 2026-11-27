import { Inject, Injectable, NotFoundException, NotImplementedException } from '@nestjs/common';
import { asc, eq, inArray } from 'drizzle-orm';
import { ContactsService } from '../contacts/contacts.service.js';
import { DRIZZLE, type Database, type DbOrTx } from '../database/database.module.js';
import { billItemAssignments, billItems, billParticipants, bills } from '../database/schema.js';
import { LedgerService } from '../ledger/ledger.service.js';
import type { CreateBillDto, VoidBillDto } from './dto/create-bill.dto.js';

@Injectable()
export class BillsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly ledger: LedgerService,
    private readonly contacts: ContactsService,
  ) {}

  /**
   * TODO(kamu): buat tagihan + jurnalnya (inti Level 2).
   *
   * Langkah besarnya:
   * 1. calculateSplit() → bagian tiap peserta.
   * 2. Susun baris jurnal. Contoh di QUESTS.md (kamu bayar 300rb, bertiga, rata):
   *      Rekening Bank           kredit 300.000
   *      Pengeluaran: Nongkrong  debit  100.000   (bagianmu)
   *      Piutang: Andi           debit  100.000
   *      Piutang: Budi           debit  100.000
   *    Kasus sebaliknya (teman yang bayar): akun mana yang di-kredit? Bagaimana bagian teman lain?
   * 3. Dalam SATU transaksi: ledger.createJournalEntry(..., tx) → insert bills
   *    → insert bill_participants → insert bill_items + bill_item_assignments.
   *
   * Pertanyaan: apa yang terjadi kalau insert bill_items gagal setelah jurnal tersimpan?
   * Helper yang sudah ada: this.contacts.findSelf(tx), this.contacts.findAccounts(id, tx).
   */
  async create(dto: CreateBillDto) {
    void dto;
    throw new NotImplementedException('TODO(kamu): BillsService.create');
  }

  async findOne(id: number, tx: DbOrTx = this.db) {
    const [bill] = await tx.select().from(bills).where(eq(bills.id, id));
    if (!bill) throw new NotFoundException(`Tagihan ${id} tidak ditemukan`);

    const participants = await tx
      .select()
      .from(billParticipants)
      .where(eq(billParticipants.billId, id))
      .orderBy(asc(billParticipants.id));

    const items = await tx
      .select()
      .from(billItems)
      .where(eq(billItems.billId, id))
      .orderBy(asc(billItems.id));

    const assignments = items.length
      ? await tx
          .select()
          .from(billItemAssignments)
          .where(inArray(billItemAssignments.itemId, items.map((i) => i.id)))
      : [];

    return {
      ...bill,
      participants,
      items: items.map((item) => ({
        ...item,
        participantIds: assignments
          .filter((a) => a.itemId === item.id)
          .map((a) => a.participantId),
      })),
    };
  }

  /**
   * TODO(kamu): batalkan tagihan (Level 3).
   *
   * Petunjuk:
   * - Cek transisi status dengan assertTransition(bill.status, 'VOID').
   * - ledger.reverseJournalEntry(bill.journalEntryId, ..., tx).
   * - Update bills: status = 'VOID', voidJournalEntryId = id jurnal reversal.
   *   (Tabel bills BOLEH di-update. Yang append-only hanya ledger.)
   * - Semua dalam satu transaksi.
   * - Kalau sudah ada pelunasan sebagian (PARTIALLY_SETTLED), bagaimana dengan uang
   *   yang sudah dibayar teman? Tulis keputusanmu.
   */
  async void(id: number, dto: VoidBillDto) {
    void id;
    void dto;
    throw new NotImplementedException('TODO(kamu): BillsService.void');
  }
}
