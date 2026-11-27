# 🎯 Patungan Ledger — Quest Book

Aplikasi split bill + pencatat keuangan pribadi berbasis **ledger double-entry**.
Dibangun untuk dipakai sendiri saat nongkrong dan menalangi teman, sekaligus latihan menuju **Senior Backend Engineer** (domain: money movement).

> Setup project dianggap sudah beres (NestJS + PostgreSQL + ORM pilihanmu).
> Dokumen ini fokus ke **fitur**: setiap quest punya tujuan, kriteria selesai, dan "boss fight" berupa test yang harus lolos.

---

## 📊 Progress

| Level | Quest | Status |
|---|---|---|
| 0 | Money & Pembagian | ⬜ |
| 1 | Ledger Inti | ⬜ |
| 2 | Split Bill | ⬜ |
| 3 | Pelunasan & Pembatalan | ⬜ |
| 4 | Konkurensi | ⬜ |
| 5 | Impor Mutasi | ⬜ |
| 6 | Rekonsiliasi | ⬜ |
| 7 | Multi-user & Share Link | ⬜ |
| 8 | Event & Notifikasi | ⬜ |
| 9 | Siap Produksi | ⬜ |
| ★ | Bonus Quest | ⬜ |

Ganti ⬜ jadi ✅ setiap level selesai. Rayakan. 🎉

---

## 📜 Aturan Main (berlaku di semua level)

### Invariant — hal yang TIDAK BOLEH dilanggar, apa pun yang terjadi

1. **Setiap jurnal seimbang:** total debit = total kredit.
2. **Uang tidak pernah float.** Rupiah disimpan sebagai integer (`bigint` di DB). Tidak ada `0.1 + 0.2`.
3. **Ledger append-only.** Tidak ada `UPDATE` / `DELETE` pada jurnal. Koreksi = jurnal baru (reversal).
4. **Total pembagian = total struk.** Pembulatan tidak boleh membuat uang hilang atau bertambah Rp1 pun.
5. **Aksi yang sama dua kali = efek sekali** (idempotent).
6. **Piutang tidak boleh negatif** kecuali memang dicatat sebagai kelebihan bayar.

Tulis invariant ini sebagai **assert/test**, bukan cuma komentar.

### Aturan kerja dengan AI

- 🧠 **Kamu tulis sendiri:** logika domain (pembagian, ledger, state machine, locking, matching).
- 🤖 **Claude boleh tulis:** boilerplate, DTO, module wiring, migration, data seed, test tambahan *setelah* kamu menulis test utamanya.
- 🔍 **Setiap quest diakhiri review:** minta Claude mencari bug, race condition, dan edge case di kodemu.
- ✍️ **Tidak commit kode yang tidak bisa kamu jelaskan.**

### Alur per quest (dari workflow ThePrimeagen)

1. **Pahami** — minta Claude menjelaskan konsep quest ini. Jangan minta kode dulu.
2. **Desain** — tulis sendiri struktur data dan interface (tabel, entity, method signature).
3. **Review desain** — minta Claude mengkritisi desainmu sebelum implementasi.
4. **Test dulu** — tulis test untuk kriteria selesai dan boss fight.
5. **Implementasi** — kerjakan logika inti sendiri.
6. **Review kode** — minta Claude mencari bug dan edge case.
7. **Refleksi** — tulis 3–5 kalimat di bagian "Catatan" quest: apa yang dipelajari, apa yang mengejutkan.

---

## Level 0 — 🪙 Money & Pembagian

**Tujuan:** membuat fondasi perhitungan uang yang tidak pernah salah. Murni TypeScript, belum menyentuh database. Quest ini cepat selesai — dopamine pertama. 🚀

### Yang dipelajari
- Kenapa float berbahaya untuk uang
- Value object
- Algoritma alokasi dengan sisa pembulatan (*largest remainder*)

### Fitur
- `Money` value object: integer rupiah, operasi tambah/kurang, tidak bisa negatif kecuali diizinkan
- `allocate(total, ratios)` — membagi total sesuai rasio, sisa pembulatan dibagikan dengan aturan yang konsisten

### Kriteria selesai
- [ ] `allocate(100_000, [1, 1, 1])` → hasilnya dijumlah **tepat** 100.000
- [ ] `allocate(10, [1, 1, 1])` → misalnya `[4, 3, 3]` (aturan sisa terdokumentasi)
- [ ] Hasil selalu **deterministik** (input sama → output sama)

### 👹 Boss fight
Property-based test: untuk 10.000 kombinasi acak total dan rasio, `sum(allocate(total, ratios)) === total` **selalu** benar.

### 🎤 Pertanyaan interview
> "Kenapa tidak boleh memakai `number` biasa untuk menyimpan saldo? Bagaimana kamu membagi Rp100.000 ke tiga orang?"

### Catatan
_(isi setelah selesai)_

---

## Level 1 — 📒 Ledger Inti

**Tujuan:** jantung aplikasi. Semua fitur lain menulis ke sini.

### Yang dipelajari
- Double-entry bookkeeping
- Jenis akun: aset, pengeluaran, pemasukan, piutang, utang
- Transaksi database (semua baris jurnal tersimpan atau tidak sama sekali)

### Konsep data (usulan awal — boleh kamu ubah)
- `accounts` — id, owner, tipe, nama
- `journal_entries` — id, tanggal, deskripsi, sumber (bill/settlement/import), created_at
- `postings` — id, journal_entry_id, account_id, debit, kredit

### Fitur
- Membuat akun (mis. "Rekening Bank", "E-wallet", "Pengeluaran: Nongkrong")
- Mencatat jurnal dengan banyak baris
- Melihat saldo akun dan riwayatnya

### Kriteria selesai
- [ ] Jurnal tidak seimbang **ditolak** sebelum menyentuh DB
- [ ] Jika satu baris gagal disimpan, seluruh jurnal batal (transaksi DB)
- [ ] Saldo akun dihitung dari postings (bukan kolom yang di-update manual)
- [ ] Tidak ada endpoint untuk update/delete jurnal

### 👹 Boss fight
Test: buat 1.000 jurnal acak yang seimbang → total debit seluruh sistem = total kredit seluruh sistem.

### 🎤 Pertanyaan interview
> "Kenapa ledger sebaiknya append-only? Bagaimana cara memperbaiki jurnal yang salah input?"

### Stretch
- Simpan saldo ter-cache per akun, lalu buat job yang memverifikasi cache = hasil hitung ulang dari postings

### Catatan
_(isi setelah selesai)_

---

## Level 2 — 🧾 Split Bill

**Tujuan:** fitur yang langsung kamu pakai saat nongkrong.

### Yang dipelajari
- Memodelkan domain nyata yang berantakan
- Menerjemahkan aksi bisnis menjadi jurnal ledger

### Contoh: kamu bayar Rp300.000 untuk kamu, Andi, Budi (rata)

| Akun | Debit | Kredit |
|---|---|---|
| Rekening Bank | | 300.000 |
| Pengeluaran: Nongkrong (bagianmu) | 100.000 | |
| Piutang: Andi | 100.000 | |
| Piutang: Budi | 100.000 | |

### Fitur
- Kontak teman (tanpa perlu akun aplikasi). Setiap kontak punya akun piutang/utang sendiri
- Tagihan dengan item, peserta, dan siapa yang membayar
- Metode pembagian: **rata**, **per item**, **persentase/nominal manual**
- Pajak & service charge dibagi **proporsional** terhadap subtotal masing-masing
- **Total struk adalah sumber kebenaran** — pembagian harus pas dengan angka di struk
- Kasus sebaliknya: teman yang membayar, kamu yang berutang (akun utang)

### Kriteria selesai
- [ ] Bagi rata Rp100.000 ke 3 orang → total piutang + bagianmu = Rp100.000 tepat
- [ ] Per item: A pesan kopi 25rb, B pesan makan 60rb, service 5% + pajak → total per orang pas dengan struk
- [ ] Membuat tagihan otomatis membuat jurnal yang seimbang
- [ ] Halaman/endpoint "siapa berutang berapa ke saya" (saldo per kontak)

### 👹 Boss fight
Ambil **3 struk asli** dari nongkrongmu, input ke sistem → semua angka cocok dengan struk sampai rupiah terakhir.

### 🎤 Pertanyaan interview
> "Bagaimana kamu memodelkan service charge dan pajak supaya totalnya tidak meleset karena pembulatan?"

### Catatan
_(isi setelah selesai)_

---

## Level 3 — 💸 Pelunasan & Pembatalan

**Tujuan:** mencatat pembayaran teman dengan aman.

### Yang dipelajari
- State machine
- Idempotency key
- Reversal entry

### State tagihan (usulan)
```
OPEN ──► PARTIALLY_SETTLED ──► SETTLED
  │              │
  └──────► VOID ◄┘   (VOID hanya lewat reversal)
```

### Fitur
- Catat pelunasan penuh atau sebagian
- Header `Idempotency-Key` pada endpoint pelunasan:
  - key sama + payload sama → kembalikan respons yang sama, **tanpa** jurnal baru
  - key sama + payload beda → tolak (mis. 422)
- Batalkan tagihan → **jurnal reversal**, bukan delete
- Audit trail: siapa melakukan apa, kapan

### Kriteria selesai
- [ ] Request pelunasan yang dikirim 5× dengan key sama → hanya 1 jurnal
- [ ] Transisi state ilegal (mis. SETTLED → OPEN) ditolak
- [ ] Setelah VOID, saldo piutang kembali seperti sebelum tagihan dibuat
- [ ] Keputusan tertulis: kelebihan bayar ditolak atau dicatat sebagai saldo lebih?

### 👹 Boss fight
Simulasikan klien yang timeout dan mengirim ulang request pelunasan 10× → uang tercatat masuk **sekali**.

### 🎤 Pertanyaan interview
> "Apa itu idempotency key dan berapa lama key perlu disimpan? Apa yang terjadi kalau dua request dengan key yang sama datang bersamaan?"

### Catatan
_(isi setelah selesai)_

---

## Level 4 — ⚔️ Konkurensi

**Tujuan:** membuktikan sistemmu tetap benar saat banyak hal terjadi bersamaan. Ini level yang paling membedakan junior dan senior.

### Yang dipelajari
- Race condition
- Isolation level PostgreSQL
- `SELECT ... FOR UPDATE`, optimistic vs pessimistic locking
- Deadlock dan urutan locking

### Fitur
- Pelunasan dan edit tagihan aman terhadap request bersamaan
- Test konkurensi dengan **PostgreSQL sungguhan** (mis. Testcontainers), bukan mock

### Kriteria selesai
- [ ] Bisa menjelaskan race condition yang terjadi **tanpa** locking (tulis skenarionya)
- [ ] Memilih strategi locking dan menuliskan alasannya (ADR singkat)
- [ ] Tidak ada deadlock pada skenario dua tagihan yang saling melibatkan kontak yang sama

### 👹 Boss fight
Piutang Andi Rp100.000. Kirim **20 request pelunasan Rp10.000 secara paralel** →
- tepat 10 berhasil
- sisa piutang = 0
- tidak pernah negatif
- seluruh ledger tetap seimbang

### 🎤 Pertanyaan interview
> "Dua transfer dari akun yang sama datang bersamaan. Bagaimana kamu mencegah saldo minus? Kapan kamu memilih optimistic locking?"

### Catatan
_(isi setelah selesai)_

---

## Level 5 — 📥 Impor Mutasi

**Tujuan:** memasukkan data dari dunia nyata yang berantakan.

> ⚠️ Gunakan file CSV/PDF yang **kamu unduh sendiri** dari internet banking. Jangan membuat scraper yang login ke bank.

### Yang dipelajari
- Adapter pattern (satu parser per format bank)
- Deduplikasi dan impor yang idempotent
- Menangani data kotor

### Fitur
- Upload file mutasi → simpan sebagai `statement` + `statement_lines`
- Parser per bank/e-wallet di balik satu interface
- Deteksi duplikat saat file yang sama (atau periode yang tumpang tindih) diimpor ulang
- Laporan baris yang gagal diparse, tanpa menggagalkan seluruh impor

### Kriteria selesai
- [ ] Impor file yang sama 2× → tidak ada baris ganda
- [ ] Dua transaksi asli yang identik (nominal, tanggal, deskripsi sama) **tidak** dianggap duplikat
- [ ] Baris rusak dilaporkan, baris lain tetap masuk

### 👹 Boss fight
Impor 3 bulan mutasi aslimu, lalu impor lagi file yang periodenya tumpang tindih → jumlah baris tetap benar.

### 🎤 Pertanyaan interview
> "Bagaimana kamu membuat kunci deduplikasi untuk mutasi bank, padahal dua transaksi sah bisa terlihat identik?"

### Catatan
_(isi setelah selesai)_

---

## Level 6 — 🔍 Rekonsiliasi

**Tujuan:** sistem otomatis mendeteksi teman yang sudah bayar.

### Yang dipelajari
- Algoritma matching dengan skor
- Batch job terjadwal
- Menelusuri selisih sampai akar masalah

### Fitur
- Cocokkan baris mutasi dengan jurnal/piutang:
  - nominal sama
  - tanggal dalam jendela waktu tertentu
  - petunjuk nama di deskripsi transfer
- Saran pencocokan → kamu konfirmasi atau tolak
- Daftar **unmatched**: ada di bank tapi tidak di ledger, atau sebaliknya
- Job rekonsiliasi harian

### Kriteria selesai
- [ ] Transfer masuk dari "ANDI ..." Rp100.000 → disarankan cocok dengan piutang Andi
- [ ] Ambigu (dua teman bayar nominal sama, hari sama) → **tidak** dicocokkan otomatis, minta konfirmasi
- [ ] Satu transfer yang melunasi beberapa tagihan bisa ditangani

### 👹 Boss fight
Dari data 1 bulan asli: persentase transaksi yang cocok otomatis, dan **tidak ada satu pun** pencocokan otomatis yang salah.

### 🎤 Pertanyaan interview
> "Ledger dan laporan bank selisih Rp50.000. Langkah apa yang kamu ambil untuk menemukan akar masalahnya?"

### Catatan
_(isi setelah selesai)_

---

## Level 7 — 👥 Multi-user & Share Link

**Tujuan:** teman bisa melihat tagihannya, bahkan tanpa install aplikasi.

### Yang dipelajari
- Autentikasi dan otorisasi
- Pemisahan data privat dan data bersama
- Token akses terbatas

### Fitur
- Login
- Share link tagihan (read-only, bisa kedaluwarsa, bisa dicabut)
- Teman yang mendaftar bisa menautkan dirinya dengan kontak yang sudah ada
- Grup nongkrong dengan tagihan bersama

### Kriteria selesai
- [ ] Ledger pribadimu (saldo bank, pengeluaran) **tidak pernah** terlihat oleh teman
- [ ] Share link tidak bisa dipakai menebak tagihan lain (ID tidak berurutan / token acak)
- [ ] Dua orang mengedit tagihan grup bersamaan → tidak ada perubahan yang hilang diam-diam

### 👹 Boss fight
Tulis test otorisasi: setiap endpoint dicoba oleh user yang **tidak berhak** → semuanya ditolak.

### 🎤 Pertanyaan interview
> "Bagaimana kamu mendesain otorisasi supaya data keuangan pribadi tidak bocor ke anggota grup?"

### Catatan
_(isi setelah selesai)_

---

## Level 8 — 📣 Event & Notifikasi

**Tujuan:** sistem bereaksi terhadap kejadian, dengan andal.

### Yang dipelajari
- Event-driven design
- **Outbox pattern**
- Queue (BullMQ atau Kafka), retry, consumer yang idempotent

### Fitur
- Event: `BillCreated`, `SettlementRecorded`, `BillSettled`
- Outbox: event ditulis di transaksi DB yang sama dengan perubahan data
- Pengingat otomatis untuk piutang yang belum dibayar (mis. lewat Telegram/email)
- Retry dengan backoff saat layanan notifikasi gagal

### Kriteria selesai
- [ ] Matikan worker di tengah proses → setelah hidup, event tetap terkirim
- [ ] Event yang terkirim 2× → notifikasi tetap muncul sekali
- [ ] Tidak ada event untuk transaksi yang di-rollback

### 👹 Boss fight
Buat "layanan notifikasi palsu" yang gagal 50% secara acak → semua pengingat akhirnya terkirim tepat sekali.

### 🎤 Pertanyaan interview
> "Kenapa tidak langsung publish ke Kafka setelah commit DB? Masalah apa yang diselesaikan outbox pattern?"

### Catatan
_(isi setelah selesai)_

---

## Level 9 — 🚀 Siap Produksi

**Tujuan:** aplikasi hidup 24/7 dan kamu tahu saat ada yang rusak.

### Yang dipelajari
- Observability
- Operasional dan penanganan insiden

### Fitur
- Log terstruktur dengan request ID
- Health check dan metrik (latency, error rate, jumlah transaksi)
- Alert yang bermakna (bukan spam)
- Backup database + **uji restore**
- Graceful shutdown (transaksi yang berjalan tidak terputus saat deploy)
- Deploy ke VPS/cloud dengan CI

### Kriteria selesai
- [ ] Bisa melacak satu request dari log, dari masuk sampai jurnal tercatat
- [ ] Restore backup ke database kosong berhasil, dan ledger tetap seimbang
- [ ] Ada runbook singkat: "kalau X terjadi, lakukan Y"

### 👹 Boss fight
Jalankan selama 30 hari dipakai sungguhan bersama teman. Tulis **postmortem** untuk setiap insiden (template di bawah).

### 🎤 Pertanyaan interview
> "Ceritakan insiden produksi yang pernah kamu tangani. Apa akar masalahnya dan bagaimana kamu mencegahnya terulang?"

### Catatan
_(isi setelah selesai)_

---

## ★ Bonus Quest

Kerjakan kapan saja saat butuh variasi:

- [ ] **Simplifikasi utang** — A utang B, B utang C → hitung jumlah transfer paling sedikit (algoritma graf)
- [ ] **Liburan multi-mata uang** — kurs saat transaksi vs saat pelunasan
- [ ] **Laporan bulanan** — pengeluaran nongkrong vs kebutuhan lain (hanya bagianmu, bukan talangan)
- [ ] **Scan struk** — foto struk → item terisi otomatis (pakai AI, tapi validasi totalnya!)
- [ ] **Audit log viewer** — riwayat lengkap satu tagihan dari awal sampai lunas
- [ ] **Load test** — berapa pelunasan per detik yang sanggup ditangani sebelum ada yang melambat?

---

## 🗺️ Pemetaan ke Lowongan Senior Backend

| Requirement lowongan | Level |
|---|---|
| Accounts, balances, transfers, payments | 1, 2, 3 |
| Exactly once, transaction states, safe retries | 3, 8 |
| Complete audit trails | 1, 3 |
| Partner delays, errors, duplicate messages | 5, 8 |
| Batch processing & reconciliation | 5, 6 |
| Transactions, locking, query tuning | 1, 4 |
| Redis / Kafka / event-driven | 8 |
| Tests, monitoring, alerting | semua, terutama 9 |
| Investigate production issues, root cause | 6, 9 |

---

## 🧰 Template

### Prompt untuk Claude Code

**Memahami konsep (langkah 1):**
```
Saya mau mengerjakan Level [N] di QUESTS.md. Jelaskan konsep [X] dengan contoh
yang relevan untuk aplikasi split bill ini. Jangan tulis kode implementasi.
Akhiri dengan 3 pertanyaan untuk menguji pemahaman saya.
```

**Review desain (langkah 3):**
```
Ini desain saya untuk Level [N]: [tempel tabel/entity/interface].
Kritisi: invariant mana yang bisa dilanggar? Race condition apa yang mungkin?
Jangan perbaiki, cukup tunjukkan masalahnya dan beri petunjuk.
```

**Review kode (langkah 6):**
```
Review diff ini seperti senior engineer di tim payments.
Cari: bug, race condition, masalah pembulatan, idempotency, dan edge case yang
belum di-test. Urutkan dari yang paling berbahaya.
```

**Kuis akhir level:**
```
Buat 5 pertanyaan interview tentang yang saya kerjakan di Level [N],
berdasarkan kode saya. Nilai jawaban saya satu per satu.
```

### ADR (Architecture Decision Record)

```markdown
# ADR-[nomor]: [judul keputusan]

## Konteks
Masalah apa yang sedang diselesaikan?

## Opsi
1. ...
2. ...

## Keputusan
Opsi yang dipilih dan alasannya.

## Konsekuensi
Apa yang jadi lebih mudah, apa yang jadi lebih sulit?
```

### Postmortem

```markdown
# Postmortem: [judul insiden]

- **Tanggal:**
- **Dampak:** siapa/apa yang terdampak, berapa lama
- **Kronologi:** apa yang terjadi, kapan terdeteksi, kapan pulih
- **Akar masalah:** (tanya "kenapa" sampai 5×)
- **Perbaikan permanen:**
- **Pelajaran:**
```
