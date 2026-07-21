# PRD: Quran Reading Tracker ("1 Hari 1 Juz")

**Versi:** 0.4 (Revisi — penyimpanan lokal)  
**Pemilik Produk:** Personal project (single-user)  
**Tanggal:** 21 Juli 2026

---

## 1. Latar Belakang

Target pribadi adalah khatam Al-Qur'an dengan kebiasaan membaca 2 halaman pada setiap sesi sebelum dan sesudah 5 sholat wajib (Subuh, Dzuhur, Ashar, Maghrib, Isya).

Dengan 5 waktu sholat × 2 sesi = 10 sesi per hari, dan target 2 halaman per sesi, target harian adalah 20 halaman.

Aplikasi menggunakan nomor halaman aktual sebagai **source of truth** progres membaca. Informasi juz hanya merupakan hasil mapping dari halaman atau metadata sumber Al-Qur'an yang digunakan.

Tantangan utama:

- Sesi membaca dapat terlewat dan menimbulkan hutang halaman (rapel).
- Hutang terakumulasi sebagai carry-over dan otomatis ditambahkan ke target sesi berikutnya.
- Durasi setiap sesi perlu dicatat untuk melihat pola kebiasaan membaca.
- Progres harian dan progres menuju khatam perlu terlihat dengan jelas.
- User dapat membaca langsung melalui reader di aplikasi.
- User tetap dapat mencatat bacaan dari mushaf fisik secara manual.
- Aplikasi merupakan client-side app tanpa backend; seluruh data disimpan di **localStorage** browser.
- Karena tidak ada database, data bersifat per-perangkat dan per-browser. Diperlukan mekanisme Export/Import untuk cadangan dan migrasi antar perangkat.
- Timer dan sesi aktif harus tetap aman jika halaman di-refresh atau aplikasi ditutup.

---

## 2. Tujuan & Metrik Sukses

| Tujuan | Metrik |
|---|---|
| Konsisten membaca dalam 10 sesi/hari | Persentase sesi selesai per hari |
| Mencapai target 20 halaman/hari | Halaman aktual vs target harian |
| Menyelesaikan khatam | Progres halaman menuju halaman terakhir |
| Mengetahui posisi bacaan | `next_page` sebagai halaman berikutnya yang harus dibaca |
| Insight kebiasaan | Rata-rata durasi baca per sesi dan waktu sholat |
| Mengurangi hutang bacaan | Jumlah halaman rapel yang masih outstanding |
| Membaca langsung dari aplikasi | Persentase sesi menggunakan reader |
| Melacak siklus khatam | Durasi setiap siklus khatam |

---

## 3. Target Pengguna

Aplikasi merupakan personal app dengan satu pengguna.

Tidak diperlukan:

- Multi-user.
- Multi-role.
- Multi-tenant.
- Social sharing.

Traffic diperkirakan sangat rendah dan hanya digunakan oleh satu pengguna aktif.

---

## 4. Ruang Lingkup

### In-scope MVP

- Dashboard 10 sesi membaca per hari.
- 5 waktu sholat × sesi sebelum dan sesudah.
- Quran Reader terintegrasi.
- Tracking halaman menggunakan nomor halaman aktual.
- Logging halaman per sesi.
- Timer yang persisted di localStorage.
- Input manual untuk bacaan dari mushaf fisik.
- Mekanisme rapel halaman sebagai carry-over.
- Pelunasan carry-over otomatis pada sesi berikutnya.
- Dashboard progres harian.
- Dashboard progres khatam.
- Posisi bacaan menggunakan `next_page`.
- Siklus khatam (`KhatamCycle`).
- Passcode lokal sederhana (client-side lock).
- Export/Import data (JSON) untuk cadangan.
- Settings dasar.
- Penyimpanan lokal menggunakan localStorage.
- Deploy sebagai static/client-side app (mis. Vercel static).

### Out-of-scope MVP

- Jadwal sholat otomatis berdasarkan lokasi.
- Auto-detection sesi terlewat berdasarkan waktu sholat.
- Push notification.
- Multi-user.
- Sharing progress.
- Tafsir.
- Audio murottal.
- Tajwid highlighting.
- Terjemahan Indonesia.
- Sinkronisasi data antar perangkat / cloud sync.
- Backend, database, dan autentikasi server.
- Offline Quran Reader penuh.

---

## 5. Konsep Utama

### 5.1 Halaman sebagai Source of Truth

Aplikasi menggunakan nomor halaman mushaf sebagai sumber utama progres.

Default standar:

- Mushaf Madinah.
- Total 604 halaman.

Nomor juz tidak disimpan sebagai sumber utama, tetapi dihitung berdasarkan metadata halaman atau API Al-Qur'an.

### 5.2 `next_page`

Aplikasi menyimpan `next_page`, yaitu halaman berikutnya yang harus dibaca.

Contoh:

```text
next_page = 100

User membaca:
100
101

Setelah selesai:
next_page = 102
```

Dengan konsep ini tidak ada ambiguitas antara halaman terakhir yang selesai dibaca dan halaman berikutnya.

### 5.3 Target Harian

Default:

```text
10 sesi × 2 halaman = 20 halaman/hari
```

Target dapat diubah melalui Settings.

---

## 6. User Flow Utama

1. User membuka aplikasi.
2. User membuka kunci aplikasi menggunakan passcode lokal.
3. User masuk ke Dashboard Hari Ini.
4. Sistem mengecek apakah 10 sesi hari ini sudah tersedia.
5. Jika belum, sistem membuat sesi secara lazy generation.
6. User memilih sesi.
7. User menekan **Mulai Baca**.
8. Sistem menyimpan `started_at` dan mengubah status menjadi `in_progress`.
9. Reader dibuka pada `next_page`.
10. Timer dihitung berdasarkan selisih waktu sekarang dengan `started_at`.
11. User membaca dan berpindah halaman.
12. Sistem mencatat halaman terjauh (`furthest_page`) selama sesi.
13. User menekan **Selesai**.
14. Sistem menampilkan konfirmasi halaman yang dibaca.
15. User dapat mengoreksi jumlah atau posisi halaman.
16. Sistem menyimpan sesi.
17. `next_page` diperbarui.
18. Jika terdapat carry-over, bacaan otomatis dialokasikan untuk melunasinya lebih dulu.
19. Dashboard dan progres diperbarui.

---

## 7. Functional Requirements

### FR-1: Slot Sesi Harian

Setiap hari memiliki 10 sesi:

```text
Subuh - Sebelum
Subuh - Sesudah

Dzuhur - Sebelum
Dzuhur - Sesudah

Ashar - Sebelum
Ashar - Sesudah

Maghrib - Sebelum
Maghrib - Sesudah

Isya - Sebelum
Isya - Sesudah
```

Status sesi:

```text
pending
in_progress
completed
skipped
```

Default target setiap sesi adalah 2 halaman.

Sesi tidak perlu dibuat melalui cron pukul 00:00.

Sistem menggunakan **lazy generation**:

```text
User membuka Dashboard
        ↓
Cek sesi tanggal hari ini
        ↓
Belum tersedia?
        ↓
Generate 10 sesi
        ↓
Tampilkan Dashboard
```

---

### FR-2: Quran Reader

Reader menampilkan teks Al-Qur'an berdasarkan halaman mushaf.

Data diambil dari **AlQuran Cloud API** menggunakan endpoint per-halaman:

```text
GET https://api.alquran.cloud/v1/page/{page}/quran-uthmani
```

`{page}` bernilai 1–604 (Mushaf Madinah). Respons berisi daftar ayat pada halaman tersebut beserta info surah dan juz. API bersifat gratis dan tanpa API key. Nomor juz untuk indikator posisi diambil dari field juz pada respons ini.

Fitur:

- Halaman sebelumnya.
- Halaman berikutnya.
- Nomor halaman.
- Informasi juz.
- Timer aktif.
- Tombol selesai.
- Prefetch halaman berikutnya.

Reader dibuka dari `next_page`.

Sistem menyimpan:

```text
start_page
furthest_page
```

Jumlah halaman yang diajukan saat selesai:

```text
actual_pages = furthest_page - start_page + 1
```

Navigasi mundur tidak menambah jumlah halaman.

Sebelum sesi disimpan, user dapat mengoreksi:

- Halaman awal.
- Halaman akhir.
- Jumlah halaman.

---

### FR-3: Timer Persisted

Saat user menekan **Mulai Baca**:

```text
started_at = current timestamp
status = in_progress
```

Timer frontend dihitung menggunakan:

```text
current_time - started_at
```

`started_at` disimpan di localStorage sebagai timestamp absolut, sehingga timer tetap berjalan jika:

- Browser di-refresh.
- User berpindah halaman.
- Aplikasi ditutup sementara.
- User membuka aplikasi kembali.

Catatan: karena tanpa server, timer bergantung pada jam perangkat. Jika localStorage dibersihkan saat sesi `in_progress`, sesi aktif akan hilang.

Saat selesai:

```text
completed_at = current timestamp
duration_seconds = completed_at - started_at
```

---

### FR-4: Logging Sesi

Setiap sesi menyimpan:

- Tanggal.
- Waktu sholat.
- Jenis sesi.
- Target halaman.
- Halaman aktual.
- Halaman awal.
- Halaman akhir.
- Waktu mulai.
- Waktu selesai.
- Durasi.
- Status.
- Catatan opsional.
- Mode membaca (`reader` atau `manual`).

User dapat melakukan input manual jika membaca dari mushaf fisik.

Input manual tetap memperbarui `next_page`.

---

### FR-5: Sesi Terlewat

Untuk MVP, sesi tidak otomatis dianggap terlewat berdasarkan jadwal sholat.

User dapat memilih:

```text
Lewati Sesi
```

Saat sesi dilewati:

```text
status = skipped
```

Target halaman yang belum dibaca ditambahkan ke penghitung carry-over (`carry_over_pages`) di `AppSettings`, sehingga otomatis ikut ke sesi berikutnya.

Integrasi jadwal sholat otomatis direncanakan pada fase berikutnya.

---

### FR-6: Mekanisme Rapel / Carry-Over

Rapel tidak disimpan sebagai status sesi maupun sebagai daftar hutang per sesi.

Rapel direpresentasikan sebagai **satu penghitung total** `carry_over_pages` di `AppSettings`. Halaman yang belum terbaca dari sesi mana pun (dilewati atau kurang dari target) menambah penghitung ini; halaman yang dibaca melebihi target normal mengurangi penghitung ini.

Target efektif sebuah sesi dihitung:

```text
effective_target = pages_per_slot + carry_over_pages
```

Contoh:

```text
carry_over_pages = 4   (2 sesi terlewat × 2 halaman)

Sesi berikutnya:
target normal   = 2
carry-over      = 4
effective_target = 6
```

Saat sesi selesai, sistem otomatis mengurangi carry-over lebih dulu, lalu sisanya:

```text
Misal user membaca 6 halaman:
- 4 halaman melunasi carry-over  → carry_over_pages = 0
- 2 halaman memenuhi target normal

Misal user membaca 5 halaman:
- 4 halaman melunasi carry-over  → carry_over_pages = 0
- 1 halaman dari target normal   → kurang 1 → carry_over_pages = 1
```

Carry-over dibawa terus sampai lunas dan tidak otomatis hangus pada pergantian hari. Alokasi bersifat otomatis (tidak per sesi asal), sehingga user tidak perlu memilih hutang mana yang dibayar.

---

### FR-7: Progres

Dashboard menampilkan:

```text
Hari Ini
12 / 20 halaman

Hutang
4 halaman

Posisi
Halaman 213 / 604

Khatam
35%
```

Informasi juz dihitung berdasarkan posisi halaman.

Progres khatam menggunakan halaman aktual, bukan asumsi 20 halaman = 1 juz.

---

### FR-8: Siklus Khatam

Setiap perjalanan membaca dicatat sebagai `KhatamCycle`.

Ketika halaman terakhir selesai:

```text
Khatam selesai 🎉
```

Sistem menyimpan tanggal selesai.

User dapat memulai siklus baru.

Contoh statistik:

```text
Khatam #1
32 hari

Khatam #2
29 hari

Khatam #3
Sedang berjalan
```

---

### FR-9: Statistik

Statistik meliputi:

- Durasi baca per sesi.
- Durasi baca per hari.
- Durasi baca per minggu.
- Rata-rata durasi berdasarkan waktu sholat.
- Total halaman per hari.
- Total halaman per minggu.
- Target vs aktual.
- Streak mencapai target harian.
- Jumlah hutang halaman.
- Riwayat khatam.

---

### FR-10: Riwayat

Riwayat menampilkan semua sesi.

Filter:

- Tanggal.
- Rentang tanggal.
- Waktu sholat.
- Status.
- Mode baca.

Setiap entri menampilkan:

- Tanggal.
- Slot.
- Halaman awal-akhir.
- Jumlah halaman.
- Durasi.
- Mode baca.
- Hutang yang dibayar jika ada.

---

### FR-11: Settings

Settings MVP:

- Target halaman per sesi.
- Koreksi `next_page`.
- Timezone.
- Sumber Quran.
- Informasi mushaf.
- Export data ke file JSON.
- Import data dari file JSON.
- Reset seluruh data lokal.
- Ubah passcode lokal.

Default:

```text
pages_per_slot = 2
timezone = Asia/Jakarta
mushaf_type = Madinah 604 pages
```

Export/Import mengunduh dan memuat kembali seluruh isi localStorage aplikasi sebagai satu file JSON. Ini adalah satu-satunya mekanisme cadangan dan migrasi antar perangkat pada MVP.

---

## 8. Auth (Passcode Lokal)

MVP menggunakan satu passcode sederhana sebagai lock lokal pada perangkat. Karena aplikasi berjalan sepenuhnya di client tanpa backend, ini hanya penghalang ringan, **bukan keamanan sesungguhnya**. Siapa pun dengan akses ke localStorage/DevTools dapat melihat data.

Passcode disimpan sebagai hash di localStorage.

Flow:

```text
/login
    ↓
validasi passcode terhadap hash di localStorage
    ↓
set flag session (mis. sessionStorage) sebagai unlocked
    ↓
akses aplikasi
```

Route yang diproteksi (client-side guard):

```text
/dashboard
/reader
/history
/stats
/settings
```

Saat pertama kali dibuka dan belum ada passcode, aplikasi meminta user membuat passcode baru.

Passcode dapat diubah dari Settings.

---

## 9. Tech Stack

| Layer | Pilihan |
|---|---|
| Framework | Next.js App Router |
| Styling | Tailwind CSS |
| Penyimpanan | Browser localStorage |
| Akses Storage | Wrapper typed + Zod validation |
| State/Cache | React Query / SWR (untuk Quran API) + React state |
| Auth | Passcode lokal (hash di localStorage) |
| Quran Data | AlQuran Cloud API (alquran.cloud) |
| Chart | Recharts |
| Deployment | Vercel (static/client-side) |
| Timer | `started_at` di localStorage + client-side display |
| Cache Reader | React Query / SWR |
| Timezone Default | Asia/Jakarta |

---

## 10. Data Model

Data disimpan di localStorage sebagai kumpulan koleksi JSON di bawah satu namespace, misalnya:

```text
1juz:sessions      → array ReadingSession
1juz:settings      → objek AppSettings (singleton, termasuk carry_over_pages)
1juz:khatamCycles  → array KhatamCycle
1juz:auth          → { passcodeHash }
1juz:schemaVersion → number (untuk migrasi struktur)
```

`id` dibuat di client menggunakan UUID. Relasi antar entitas menggunakan referensi `id` (bukan foreign key database). Setiap operasi tulis membaca koleksi, memodifikasi array, lalu menyimpan kembali koleksi tersebut.

### ReadingSession

```text
ReadingSession

id
date
prayer
session_type
base_target_pages
actual_pages
page_start
page_end
started_at
completed_at
duration_seconds
status
reading_mode
note
created_at
updated_at
```

Enum:

```text
prayer:
subuh
dzuhur
ashar
maghrib
isya

session_type:
sebelum
sesudah

status:
pending
in_progress
completed
skipped

reading_mode:
reader
manual
```

---

### AppSettings

Singleton settings. Rapel/carry-over disimpan di sini sebagai satu penghitung total, bukan sebagai entitas terpisah.

```text
AppSettings

id
next_page
pages_per_slot
carry_over_pages
timezone
mushaf_type
quran_source
created_at
updated_at
```

`carry_over_pages` adalah total halaman rapel yang masih outstanding (default 0). `current_juz` tidak perlu disimpan karena dapat dihitung dari halaman.

---

### KhatamCycle

```text
KhatamCycle

id
cycle_number
start_page
end_page
started_at
completed_at
status
created_at
updated_at
```

Status:

```text
active
completed
```

---

## 11. Non-Functional Requirements

### Mobile First

Mayoritas penggunaan dari smartphone.

UI harus:

- Ringkas.
- Tombol besar.
- Mudah digunakan satu tangan.
- Minim ketukan.
- Reader nyaman untuk teks Arab.

### Performance

Reader harus:

- Prefetch halaman berikutnya.
- Menggunakan caching.
- Menampilkan loading state.
- Menampilkan error state.

### Reliability

Sesi aktif tidak boleh hilang akibat refresh.

Timer menggunakan `started_at` yang tersimpan di localStorage sebagai sumber utama.

Karena data hanya berada di satu perangkat, user diingatkan untuk melakukan Export berkala. Import harus memvalidasi struktur data (mis. dengan Zod) sebelum menimpa data yang ada, dan idealnya menawarkan konfirmasi sebelum overwrite.

### Internet Connection

Reader membutuhkan internet untuk mengambil data Al-Qur'an.

Jika API gagal:

- Tampilkan pesan error.
- Izinkan retry.
- User tetap dapat mencatat sesi manual.

### Privacy

Tidak menggunakan analytics pihak ketiga untuk MVP.

---

## 12. Daftar Halaman

```text
/login
/dashboard
/reader/[sessionId]
/history
/stats
/settings
```

### Login

Form passcode sederhana. Jika belum ada passcode, tampilkan form pembuatan passcode.

### Dashboard

Menampilkan:

- Progres hari ini.
- 10 sesi.
- Posisi halaman.
- Progres khatam.
- Hutang halaman.

### Reader

Menampilkan:

- Teks Al-Qur'an.
- Nomor halaman.
- Juz.
- Timer.
- Navigasi.
- Tombol selesai.

### History

Riwayat sesi membaca.

### Stats

Statistik kebiasaan dan progres.

### Settings

Konfigurasi aplikasi.

---

## 13. Roadmap

### Fase 1 — MVP

- Auth.
- Dashboard.
- Lazy-generated daily sessions.
- Quran Reader.
- Timer persisted.
- Manual reading input.
- Carry-over rapel.
- Progress tracking.
- `next_page`.
- Khatam Cycle.
- Passcode lokal.
- Export/Import data (JSON).
- Settings.
- Deploy Vercel (static/client-side).

### Fase 2

- Statistik lengkap.
- Riwayat dengan filter.
- Terjemahan Indonesia.
- PWA.
- Offline tolerance.
- UX reader lebih lengkap.
- Opsi cloud sync / backend untuk sinkronisasi antar perangkat.

### Fase 3

- Integrasi API jadwal sholat.
- Lokasi user.
- Auto-detection sesi terlewat.
- Push notification.
- Reminder sebelum/sesudah sholat.

---

## 14. Keputusan MVP

| Area | Keputusan |
|---|---|
| Source of truth progres | Nomor halaman |
| Mushaf | Madinah 604 halaman |
| Posisi baca | `next_page` |
| Reader | Teks Arab |
| Timer | Persisted menggunakan `started_at` |
| Rapel | Carry-over total di `AppSettings` |
| Alokasi rapel | Otomatis, lunasi carry-over lebih dulu |
| Masa berlaku hutang | Sampai lunas |
| Quran API | AlQuran Cloud (per halaman, 1–604) |
| Sesi terlewat | Manual `Lewati Sesi` |
| Jadwal sholat otomatis | Fase 3 |
| Mushaf fisik | Input manual |
| Penyimpanan | localStorage (client-side, tanpa backend) |
| Auth | Passcode lokal (hash di localStorage) |
| Ganti passcode | Tersedia di Settings |
| Cadangan data | Export/Import JSON manual |
| Sinkronisasi antar perangkat | Tidak tersedia di MVP |
| Daily session | Lazy generation |
| Juz | Derived dari halaman/API |
| Khatam | Menggunakan `KhatamCycle` |
| Timezone default | Asia/Jakarta |

---

## 15. Acceptance Criteria MVP

MVP dianggap selesai jika:

1. User dapat mengunci/membuka aplikasi dengan passcode lokal.
2. Dashboard otomatis memiliki 10 sesi per hari.
3. User dapat memulai sesi.
4. Timer tetap berjalan setelah refresh.
5. User dapat membaca Al-Qur'an melalui Reader.
6. Reader dimulai dari `next_page`.
7. Sistem dapat menghitung halaman yang dibaca.
8. User dapat mengoreksi hasil sebelum menyimpan.
9. `next_page` diperbarui setelah sesi selesai.
10. User dapat mencatat bacaan dari mushaf fisik.
11. User dapat melewati sesi.
12. Sesi yang dilewati menambah carry-over.
13. Bacaan melebihi target otomatis mengurangi carry-over.
14. Dashboard menampilkan progres harian.
15. Dashboard menampilkan hutang halaman.
16. Dashboard menampilkan progres menuju khatam.
17. Siklus khatam dapat diselesaikan dan dimulai kembali.
18. Semua perhitungan tanggal menggunakan timezone aplikasi.
19. Seluruh data tersimpan di localStorage dan bertahan setelah refresh serta menutup browser.
20. User dapat meng-export seluruh data ke file JSON dan meng-import-nya kembali.
