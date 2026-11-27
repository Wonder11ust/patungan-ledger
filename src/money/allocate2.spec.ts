/**
 * Test bertingkat untuk allocate2.
 *
 * Bagian 1 (INVARIANT) berlaku untuk SEMUA cara pembagian yang benar,
 * apa pun algoritmanya. Kalau kamu menemukan cara lain selain antrean,
 * bagian ini tetap harus hijau.
 *
 * Bagian 2 (ATURAN) spesifik untuk aturan yang kita pilih:
 * largest remainder + seri → index kecil dulu. Kalau kamu memakai
 * aturan lain, bagian ini boleh kamu ubah, asal aturannya ditulis.
 *
 * Bagian 3 (VALIDASI) menolak input yang tidak masuk akal.
 *
 * Saran: kerjakan dari atas ke bawah. Setiap kelompok diberi label
 * langkah mana yang dipaksanya.
 */
import { Money } from './money.js';

const allocate2 = (total: number, ratios: number[]) =>
  new Money().allocate2(total, ratios);

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

// Kasus yang dipakai bersama oleh semua test invariant.
// Sengaja dipilih yang MENIMBULKAN SISA, kecuali satu kasus kontrol.
const KASUS: [number, number[]][] = [
  [100, [1, 3]], // kontrol: tanpa sisa
  [10, [1, 1, 1]],
  [2, [1, 1, 1]],
  [5, [1, 1]],
  [1, [1, 1, 1]],
  [10, [1, 2, 4]],
  [1_000, [25_000, 60_000]],
  [4_900, [1, 48]], // jebakan float "bagi dulu"
  [7, [0, 1]],
];

// =====================================================================
// BAGIAN 1: INVARIANT (berlaku untuk algoritma apa pun)
// =====================================================================

describe('allocate2: invariant', () => {
  // Memaksa: hasil tidak boleh kehilangan/menambah orang.
  // ❓ Kenapa [1, 1] lebih buruk daripada [1, 1, 0] untuk 3 orang?
  it.each(KASUS)('panjang output = panjang rasio: allocate2(%d, %j)', (total, ratios) => {
    expect(allocate2(total, ratios)).toHaveLength(ratios.length);
  });

  // Memaksa LANGKAH 2 (floor).
  // Invariant 2: uang tidak pernah float.
  it.each(KASUS)('setiap bagian integer: allocate2(%d, %j)', (total, ratios) => {
    for (const bagian of allocate2(total, ratios)) {
      expect(Number.isInteger(bagian)).toBe(true);
    }
  });

  // Memaksa LANGKAH 2 juga: floor (bukan round) agar tidak ada yang minus
  // setelah sisa dibagikan.
  it.each(KASUS)('tidak ada bagian negatif: allocate2(%d, %j)', (total, ratios) => {
    for (const bagian of allocate2(total, ratios)) {
      expect(bagian).toBeGreaterThanOrEqual(0);
    }
  });

  // Memaksa LANGKAH 3 (sisa = total − jumlah floor) dan LANGKAH 5
  // (sisa ditambahkan, bukan mengganti).
  // Invariant 4: total pembagian = total struk.
  it.each(KASUS)('jumlah = total: allocate2(%d, %j)', (total, ratios) => {
    expect(sum(allocate2(total, ratios))).toBe(total);
  });

  // Memaksa LANGKAH 5 dibagi Rp1 per orang, bukan ditumpuk ke satu orang.
  // Setiap orang hanya boleh meleset kurang dari Rp1 dari bagian idealnya.
  //
  // Dicek tanpa float: |bagian − total×v/Σ| < 1
  //               ⇔   |bagian×Σ − total×v| < Σ
  // ❓ Kenapa jumlah yang benar saja tidak cukup? (ingat kasus [1294, 705]
  //    dan [1000, 0] dari kode lamamu)
  it.each(KASUS)('setiap bagian meleset < Rp1 dari ideal: allocate2(%d, %j)', (total, ratios) => {
    const hasil = allocate2(total, ratios);
    const sigma = sum(ratios);
    hasil.forEach((bagian, i) => {
      expect(Math.abs(bagian * sigma - total * ratios[i])).toBeLessThan(sigma);
    });
  });

  // Memaksa algoritma bergantung pada PERBANDINGAN rasio, bukan besar angkanya.
  it('skala rasio tidak mengubah hasil: [1,1,1] = [2,2,2] = [7,7,7]', () => {
    const a = allocate2(10, [1, 1, 1]);
    expect(allocate2(10, [2, 2, 2])).toStrictEqual(a);
    expect(allocate2(10, [7, 7, 7])).toStrictEqual(a);
  });

  it('deterministik: input sama → output sama', () => {
    expect(allocate2(1_000, [3, 7, 11])).toStrictEqual(allocate2(1_000, [3, 7, 11]));
  });
});

// =====================================================================
// BAGIAN 2: ATURAN (largest remainder, seri → index kecil dulu)
// =====================================================================

describe('allocate2: aturan largest remainder', () => {
  // Memaksa LANGKAH 4: sisa ke pecahan TERBESAR, bukan ke index 0.
  // Pecahan (sebagai sisa bagi): Andi 3, Budi 6, Cici 5.
  it('sisa ke pecahan terbesar: allocate2(10, [1, 2, 4]) → [1, 3, 6]', () => {
    expect(allocate2(10, [1, 2, 4])).toStrictEqual([1, 3, 6]);
  });

  it('sisa ke pecahan terbesar: allocate2(1_000, [25_000, 60_000]) → [294, 706]', () => {
    expect(allocate2(1_000, [25_000, 60_000])).toStrictEqual([294, 706]);
  });

  // Memaksa aturan pemecah seri.
  it.each([
    [5, [1, 1], [3, 2]],
    [2, [1, 1, 1], [1, 1, 0]],
    [1, [1, 1, 1], [1, 0, 0]],
    [10, [1, 1, 1], [4, 3, 3]],
  ])('seri → index kecil dulu: allocate2(%d, %j) → %j', (total, ratios, expected) => {
    expect(allocate2(total, ratios)).toStrictEqual(expected);
  });

  // Memaksa LANGKAH 1: kalikan dulu, baru bagi.
  // 4900 × (1/49) = 99.99999999999999 → floor jadi 99, padahal haknya 100.
  it('kali dulu baru bagi: allocate2(4_900, [1, 48]) → [100, 4_800]', () => {
    expect(allocate2(4_900, [1, 48])).toStrictEqual([100, 4_800]);
  });
});

// =====================================================================
// BAGIAN 3: VALIDASI
// =====================================================================

describe('allocate2: menolak input tidak valid', () => {
  it.each<[string, number, number[]]>([
    ['total negatif', -300, [1, 1, 1]],
    ['total pecahan', 10.5, [1, 1]],
    ['rasio kosong', 10, []],
    ['semua rasio 0', 10, [0, 0]],
    ['rasio negatif', 10, [3, -1]], // ⚠️ jumlahnya tetap 10, tapi ada yang minus
    ['rasio pecahan', 10, [0.5, 1]],
    ['overflow', Number.MAX_SAFE_INTEGER, [2, 1]],
  ])('menolak %s', (_label, total, ratios) => {
    expect(() => allocate2(total, ratios)).toThrow();
  });
});
