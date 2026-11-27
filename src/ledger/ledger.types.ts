import type { accountType, journalSource } from '../database/schema.js';

export type AccountType = (typeof accountType.enumValues)[number];
export type JournalSource = (typeof journalSource.enumValues)[number];
export type NormalBalance = 'D' | 'K';

/** Satu baris jurnal yang akan disimpan. */
export interface PostingInput {
  accountId: number;
  debit: number;
  kredit: number;
  memo?: string;
}

/**
 * Input internal untuk membuat jurnal. Dipakai oleh endpoint manual,
 * split bill, dan pelunasan. Semua jalur menulis ledger lewat satu pintu.
 */
export interface JournalEntryInput {
  entryDate: string; // 'YYYY-MM-DD'
  description: string;
  source: JournalSource;
  reversesEntryId?: number;
  postings: PostingInput[];
}

export interface AccountBalance {
  accountId: number;
  totalDebit: number;
  totalKredit: number;
  /** Saldo dilihat dari sisi saldo normal akun (positif = normal). */
  balance: number;
}

/**
 * TODO(kamu): saldo normal per tipe akun.
 * Sudah dibahas: aset & beban → ?, utang & ekuitas & pendapatan → ?
 * Pertanyaan: kenapa fungsi ini lebih aman daripada menyimpan kolom normal_balance di DB?
 */
export function normalBalanceOf(type: AccountType): NormalBalance {
  void type;
  if(type === "aset" || type === "beban"){
    return "D"
  }else{
    return "K"
  }
}
