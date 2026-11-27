/**
 * LATIHAN TEST: ketik ulang test untuk allocateLatihan
 *
 * Satu test sudah ditulis sebagai contoh pola. Sisanya ada di daftar
 * komentar di bawah: ketik ulang sendiri, satu per satu.
 *
 * Urutan yang disarankan (gaya TDD):
 *   1. Ketik SATU test dari daftar.
 *   2. Jalankan → pastikan MERAH.
 *   3. Kerjakan langkah di allocate-latihan.ts sampai HIJAU.
 *   4. Ulangi.
 */
import { allocateLatihan } from './allocate-latihan.js';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('allocateLatihan', () => {
  // ── Contoh pola: Arrange → Act → Assert ──
  it('allocate(100, [1, 3]) → [25, 75]', () => {
    const hasil = allocateLatihan(100, [1, 3]);

    expect(hasil).toStrictEqual([25, 75]); // isi tepat
    expect(sum(hasil)).toBe(100); // invariant 4
  });

  // ── Kasus pembagian: ketik ulang dengan pola di atas ──
  // allocate(10, [1, 1, 1])           → [4, 3, 3]
  // allocate(2, [1, 1, 1])            → [1, 1, 0]
  // allocate(5, [1, 1])               → [3, 2]
  // allocate(100_000, [1, 1, 1])      → [33_334, 33_333, 33_333]
  // allocate(10, [1, 2, 4])           → [1, 3, 6]     ← sisa BUKAN ke index 0
  // allocate(1_000, [25_000, 60_000]) → [294, 706]
  // allocate(10, [2, 2, 2])           → [4, 3, 3]     ← sama dengan [1, 1, 1]
  // allocate(1, [1, 1, 1])            → [1, 0, 0]
  // allocate(0, [1, 2])               → [0, 0]
  // allocate(7, [0, 1])               → [0, 7]
  //
  // Bonus: setelah 2–3 test, coba ringkas pakai it.each (lihat
  // allocate.spec.ts kalau buntu).

  // ── Determinisme ──
  // Panggil allocate(1_000, [3, 7, 11]) dua kali → hasilnya harus sama.

  // ── Kasus yang harus DITOLAK (pakai expect(() => ...).toThrow()) ──
  // total negatif         → allocate(-300, [1, 1, 1])
  // total pecahan         → allocate(10.5, [1, 1])
  // rasio kosong          → allocate(10, [])
  // semua rasio 0         → allocate(10, [0, 0])
  // rasio negatif         → allocate(10, [1, -1])
  // rasio pecahan         → allocate(10, [0.5, 0.5])
  // overflow              → allocate(Number.MAX_SAFE_INTEGER, [2, 1])
});

