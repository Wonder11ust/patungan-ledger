/**
 * Kalkulator pembagian tagihan. MURNI: tanpa DB, tanpa NestJS.
 * Input angka → output angka, sehingga mudah di-test (lihat split-calculator.spec.ts).
 */
import type { splitMethod } from '../database/schema.js';

export type SplitMethod = (typeof splitMethod.enumValues)[number];

export interface SplitInput {
  method: SplitMethod;
  /** Total di struk (sudah termasuk pajak & service). Sumber kebenaran. */
  totalAmount: number;
  taxAmount: number;
  serviceAmount: number;
  participants: { contactId: number; manualAmount?: number }[];
  /** Untuk metode 'per_item'. */
  items: { amount: number; contactIds: number[] }[];
}

export interface SplitShare {
  contactId: number;
  shareAmount: number;
}

/**
 * TODO(kamu): hitung bagian setiap peserta (inti Level 2).
 *
 * Aturan yang harus dijaga:
 * - Σ shareAmount === totalAmount, sampai rupiah terakhir (invariant #4).
 * - Hasil deterministik: input sama → output sama.
 * - Urutan hasil = urutan input participants.
 *
 * Per metode:
 * - 'rata':     total dibagi rata. Pakai allocate() dari src/money (Level 0)!
 * - 'per_item': setiap item dibagi ke contactIds-nya → subtotal per orang.
 *               Lalu pajak + service dibagi PROPORSIONAL terhadap subtotal masing-masing.
 *               Pertanyaan: pakai allocate() dengan rasio apa?
 * - 'manual':   manualAmount per orang. Kalau jumlahnya ≠ totalAmount → tolak atau bagaimana?
 *
 * Validasi yang perlu dipikirkan:
 * - Σ item + pajak + service ≠ totalAmount (struk salah ketik)?
 * - contactIds di item yang tidak ada di participants?
 * - Angka negatif?
 */
export function calculateSplit(input: SplitInput): SplitShare[] {
  void input;
  throw new Error('TODO(kamu): calculateSplit belum diimplementasi');
}
