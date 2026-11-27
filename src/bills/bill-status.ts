/**
 * State machine status tagihan (Level 3).
 *
 *   OPEN ──► PARTIALLY_SETTLED ──► SETTLED
 *     │              │
 *     └──────► VOID ◄┘   (VOID hanya lewat reversal)
 */
import type { billStatus } from '../database/schema.js';

export type BillStatus = (typeof billStatus.enumValues)[number];

export class IllegalTransitionError extends Error {
  constructor(
    readonly from: BillStatus,
    readonly to: BillStatus,
  ) {
    super(`Transisi status ${from} → ${to} tidak diizinkan`);
  }
}

/**
 * TODO(kamu): lempar IllegalTransitionError jika transisi tidak sah.
 *
 * Pertanyaan:
 * - Transisi apa saja yang sah menurut diagram di atas?
 * - OPEN → OPEN (tidak berubah): sah atau tidak? Kapan itu bisa terjadi?
 * - Bolehkah tagihan SETTLED di-VOID? Diagram bilang tidak. Kenapa masuk akal?
 * - Representasi apa yang paling mudah dibaca: if/else, switch, atau tabel
 *   Record<BillStatus, BillStatus[]>?
 */
export function assertTransition(from: BillStatus, to: BillStatus): void {
  void from;
  void to;
  throw new Error('TODO(kamu): assertTransition belum diimplementasi');
}
