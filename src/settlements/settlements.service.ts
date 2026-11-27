import { Inject, Injectable, NotImplementedException } from '@nestjs/common';
import { BillsService } from '../bills/bills.service.js';
import { ContactsService } from '../contacts/contacts.service.js';
import { DRIZZLE, type Database } from '../database/database.module.js';
import { LedgerService } from '../ledger/ledger.service.js';
import type { CreateSettlementDto } from './dto/create-settlement.dto.js';

@Injectable()
export class SettlementsService {
  constructor(
    @Inject(DRIZZLE) private readonly db: Database,
    private readonly ledger: LedgerService,
    private readonly bills: BillsService,
    private readonly contacts: ContactsService,
  ) {}

  /**
   * TODO(kamu): catat pelunasan (Level 3).
   *
   * Langkah besarnya, dalam SATU transaksi:
   * 1. Ambil tagihan. Statusnya boleh menerima pelunasan? (assertTransition)
   * 2. Jurnal pelunasan. Contoh Andi membayar 100rb ke rekeningmu:
   *      Rekening Bank   debit  100.000
   *      Piutang: Andi   kredit 100.000
   *    Kasus sebaliknya (kamu melunasi utang ke teman): baris apa?
   * 3. Insert settlements.
   * 4. Hitung ulang status tagihan: PARTIALLY_SETTLED atau SETTLED?
   *    Dihitung dari mana: jumlah settlements, atau saldo akun piutang?
   *
   * Keputusan yang harus kamu tulis (kriteria Level 3):
   * - Kelebihan bayar ditolak, atau dicatat sebagai saldo lebih?
   *
   * Pertanyaan Level 4 (catat dulu, kerjakan nanti):
   * - Dua pelunasan untuk tagihan yang sama datang bersamaan. Status akhirnya benar?
   */
  async create(dto: CreateSettlementDto) {
    void dto;
    throw new NotImplementedException('TODO(kamu): SettlementsService.create');
  }
}
