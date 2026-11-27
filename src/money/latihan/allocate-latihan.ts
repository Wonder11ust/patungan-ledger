/**
 * LATIHAN: ketik ulang allocate (largest remainder)
 *
 * Cara pakai:
 * 1. Kerjakan langkah per langkah dari atas ke bawah.
 * 2. Usahakan tidak melihat money.ts. Intip hanya kalau buntu,
 *    lalu tutup lagi dan ketik dari ingatan.
 * 3. Setiap selesai satu langkah, jalankan:
 *      npx vitest src/money/latihan
 *    dan lihat test mana yang berubah dari merah ke hijau.
 * 4. Hapus baris `throw new Error('belum dikerjakan')` setelah kamu mulai.
 *
 * Bedanya dengan money.ts: di sini allocate adalah FUNGSI biasa,
 * bukan method class. Coba rasakan, mana yang lebih enak dipakai?
 */

export function allocateLatihan(totalValue: number, vals: number[]): number[] {
  // throw new Error('belum dikerjakan');

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 0: Validasi input
  // ─────────────────────────────────────────────────────────────
  // Tolak (throw) jika:
  //   - totalValue bukan integer aman, atau negatif
  //   - vals kosong
  //   - ada rasio yang bukan integer aman, atau negatif
  // Petunjuk: Number.isSafeInteger(x)
  if (!Number.isSafeInteger(totalValue)) {
    throw new Error('rasio bukan integer yang aman')
  }
  //
  // ❓ Kenapa rasio 0 untuk SEBAGIAN orang boleh, tapi tidak untuk semua?

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 0b: Jumlahkan rasio
  // ─────────────────────────────────────────────────────────────
  // Hitung sumVal. Tolak jika hasilnya 0.
  //
  // ❓ Apa yang terjadi di langkah 1 kalau sumVal = 0 tidak ditolak?
  let sumVal: number = 0;
  for (const v of vals) {
    sumVal += v;
  }

  if (sumVal === 0) {
    throw new Error('sumval tidak bisa kurang dari 0');
  }

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 1–2: Floor + catat pecahan terbuang
  // ─────────────────────────────────────────────────────────────
  // Siapkan:
  //   - result: number[]                                 → bagian tiap orang
  //   - antrean: { index: number; pecahan: number }[]    → calon penerima sisa
  //   - totalFloor: number                               → jumlah semua floor
  //
  // Loop setiap rasio (pakai vals.entries() agar dapat index):
  //   - pembilang = totalValue × v           (cek: masih safe integer?)
  //   - bagian    = floor(pembilang / sumVal)
  //   - pecahan   = pembilang % sumVal       (sisa bagi INTEGER, bukan float)
  //   - push bagian ke result, push { index, pecahan } ke antrean
  //   - tambahkan bagian ke totalFloor
  //
  // ❓ Kenapa totalValue × v dikalikan DULU, baru dibagi sumVal?
  // ❓ Untuk allocate(10, [1, 2, 4]), berapa pecahan tiap orang? (harus 3, 6, 5)
  let result: number[] = [];
  let antrean: { index: number, pecahan: number }[] = [];
  let totalFloor = 0;

  for (const [i, v] of vals.entries()) {
    let pembilang = totalValue * v;
    if (!Number.isSafeInteger(pembilang)) {
      throw new Error('pembilang tidak aman');
    }

    let bagian = Math.floor(pembilang / sumVal);
    let pecahan = pembilang % sumVal;
    result.push(bagian);
    antrean.push({
      index: i,
      pecahan: pecahan
    });
    totalFloor += bagian;
  }



  // ─────────────────────────────────────────────────────────────
  // LANGKAH 3: Hitung sisa
  // ─────────────────────────────────────────────────────────────
  // sisa = totalValue − totalFloor
  //
  // ❓ Kenapa sisa PASTI >= 0 dan PASTI < vals.length?

  let sisa = totalValue - totalFloor;

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 4: Urutkan antrean
  // ─────────────────────────────────────────────────────────────
  // Pecahan terbesar dulu. Jika seri → index lebih kecil dulu.
  // Petunjuk: antrean.sort((a, b) => ... || ...)
  //
  // ❓ Apa arti nilai negatif / nol / positif yang dikembalikan fungsi sort?
  // ❓ Kenapa yang diurutkan antrean, bukan result?

  antrean.sort((a, b) => b.pecahan - a.pecahan || a.index - b.index);

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 5: Bagikan sisa, Rp1 per orang
  // ─────────────────────────────────────────────────────────────
  // Loop sebanyak `sisa` kali. Tambahkan 1 ke result di posisi
  // index milik orang ke-i dalam antrean.
  //
  // ❓ Kenapa result[antrean[i].index] dan bukan result[i]?
  for (let i = 0; i < sisa; i++) {
    result[antrean[i].index] += 1;
  }

  // ─────────────────────────────────────────────────────────────
  // LANGKAH 6: Penjaga invariant 4
  // ─────────────────────────────────────────────────────────────
  // Jumlahkan result. Jika tidak sama dengan totalValue → throw.
  // Lalu return result.
  //
  // ❓ Kalau secara matematis tidak mungkin terpicu, kenapa tetap ditulis?
  const jumlah = result.reduce((acc,val) => acc + val,0);
  if(totalValue != jumlah){
    throw new Error("jumlah dan totalValue tidak sama")
  }
  return result;
}
