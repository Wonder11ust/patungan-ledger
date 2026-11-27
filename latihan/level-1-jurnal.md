# Latihan Level 1: Jurnal & Saldo

Cara mengisi: ganti setiap `___` dengan jawabanmu. Tulis `-` jika kosong.
Simpan, lalu bilang "sudah" di chat.

Pengingat:
- **Aset (Bank, Piutang) & Pengeluaran:** bertambah di DEBIT, berkurang di KREDIT
- **Utang & Pemasukan:** bertambah di KREDIT, berkurang di DEBIT
- **Saldo = Σ debit − Σ kredit** (dari SEMUA jurnal)
- Setiap selesai menulis jurnal: **jumlahkan kedua kolom**, harus sama.

---

## Soal A: Menalangi Cici (lanjutan pertanyaan 1)

Kamu menalangi Rp150rb untuk Cici. Jurnalnya (sudah benar):

    Piutang: Cici   Debit 150.000
    Kas             Kredit 150.000

Apakah pengeluaranmu bertambah? (ya / tidak): tidak

Alasannya: yang bertambah adalah piutang cici

---

## Soal B: Menghitung saldo setelah koreksi

Tiga jurnal yang sudah tercatat:

    Akun                     (a)          Reversal     Baru
    Rekening Bank            K 300.000    D 300.000    K 300.000
    Pengeluaran: Nongkrong   D 100.000    K 100.000    D 150.000
    Piutang: Andi            D 100.000    K 100.000    D 150.000
    Piutang: Budi            D 100.000    K 100.000    -

### Contoh (sudah dikerjakan): Piutang: Andi

- (a)       Debit: 100.000   Kredit: -
- Reversal  Debit: -         Kredit: 100.000
- Baru      Debit: 150.000   Kredit: -
- Σ         Debit: 250.000   Kredit: 100.000
- Saldo = 250.000 − 100.000 = **150.000**
- Artinya: Andi berutang Rp150rb ke saya, sesuai pembagian yang benar.

### B1. Pengeluaran: Nongkrong

- (a)       Debit: 100.000   Kredit: -
- Reversal  Debit: -   Kredit: 100.000
- Baru      Debit: 150.000   Kredit: -
- Σ         Debit: 250.000  Kredit: 100.000
- Saldo = 150.000
- Apakah sesuai dengan bagian yang benar-benar saya makan? ya

### B2. Rekening Bank

- (a)       Debit: -  Kredit: 300.000 
- Reversal  Debit: 300.000    Kredit: -
- Baru      Debit:  - Kredit: 300.000 
- Σ         Debit: 300.000   Kredit: 600.000
- Saldo = -300.000
- Arti angka negatif ini (anggap saldo awal = 0): angka benar -300.000 , tapi pengeluaran saya hanya 150.000 sisanya masih ada di andi
- Apakah sesuai kenyataan bahwa saya hanya membayar Rp300rb satu kali? ya

---

## Soal C: Kenapa tidak jurnal "selisih" saja?

Daripada reversal + jurnal baru (2 jurnal), bisa saja dibuat 1 jurnal
yang hanya berisi selisihnya:

    Pengeluaran: Nongkrong   Debit 50.000
    Piutang: Andi            Debit 50.000
    Piutang: Budi            Kredit 100.000

C1. Apakah jurnal selisih ini seimbang? ya

C2. Setelah (a) + jurnal selisih, apakah saldo akhir semua akun sama
    dengan cara reversal + baru? sama

C3. Kalau saldonya sama, apa KERUGIAN cara selisih dibanding
    reversal + baru? (Petunjuk: bayangkan kamu membuka riwayat
    tagihan ini 3 bulan lagi, atau ada koreksi kedua.)  kerugian cara selisih dibandingh  reversal + baru ialah, keterbacaan riwayatnya

---

## Soal D: Desain kolom postings (persiapan langkah 2)

Tiga opsi:
- A: kolom `debit` dan `kredit`
- B: satu kolom `amount` bertanda (+ debit, − kredit)
- C: `amount` selalu positif + `direction` ('D' / 'K')

D1. Di opsi A, baris apa saja yang TIDAK BOLEH masuk ke DB? debit dan kredit tidak bisa masuk bersamaan
1.tidak boleh ada nilai negatif
2.tidak boleh debit dan kredit terisi bersamaan
3.tidak boleh debit dan kredit nilainya sama sama 0
setiap baris harus punya tepat 1 debit/kredit yang terisi dan lainnya adalah 0, jika negatif artinya  diletakkan di arah sebaliknya dari saldo normal

D2. Untuk setiap opsi, bagaimana cara mengecek satu jurnal seimbang?
- A: debit = kredit
- B: amount + = amount -
- C: amount D = amount K

D3. Opsi pilihanmu dan alasannya (dari sisi developer, bukan
    tampilan ke pengguna): A, karena saya leebih paham cara menggunakannya
