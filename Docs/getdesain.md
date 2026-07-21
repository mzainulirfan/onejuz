# GETDESAIN — Quran Reading Tracker

## 1. Referensi Visual

Desain aplikasi mengacu pada dashboard mobile Islamic/Quran learning dengan karakter visual:

- Modern, clean, friendly, dan premium.
- Dominan warna putih/ivory dengan aksen hijau emerald.
- Card-based layout dengan sudut membulat besar.
- Shadow sangat lembut.
- Ilustrasi Islami bergaya 3D/cartoon sebagai elemen pendukung, bukan elemen utama.
- Banyak whitespace agar dashboard tidak terasa padat.
- Mobile-first dengan bottom navigation.
- Informasi penting ditampilkan dalam bentuk progress card, quick action, dan CTA yang jelas.

Tujuan adaptasi bukan menyalin isi desain referensi, tetapi menggunakan bahasa visual yang sama untuk aplikasi **Quran Reading Tracker — 1 Hari 1 Juz**.

---

## 2. Design Direction

### Style

```text
Modern Islamic
Soft Minimal
Friendly
Clean Dashboard
Rounded Cards
Emerald Green Accent
Warm Ivory Background
```

Desain harus terasa tenang dan nyaman digunakan setiap hari, terutama sebelum dan sesudah sholat.

Hindari:

- Dashboard terlalu padat.
- Terlalu banyak warna mencolok.
- Border tebal.
- Shadow berlebihan.
- Terlalu banyak ilustrasi.
- Tampilan seperti aplikasi administrasi.
- Tabel kompleks pada halaman utama.

---

## 3. Color Palette

### Primary

```text
Emerald Dark
#064E3B

Emerald
#047857

Emerald Medium
#059669

Emerald Soft
#D1FAE5
```

### Background

```text
Warm Ivory
#FAF9F6

White
#FFFFFF

Soft Green Background
#F0FDF4
```

### Accent

```text
Gold
#F4C95D

Soft Gold
#FEF3C7

Sky Blue
#7DD3FC

Soft Purple
#C4B5FD
```

### Text

```text
Primary Text
#1F2937

Secondary Text
#6B7280

Muted Text
#9CA3AF
```

### Status

```text
Completed
#059669

In Progress
#F59E0B

Pending
#94A3B8

Skipped / Rapel
#EF4444
```

---

## 4. Typography

Gunakan font modern dan mudah dibaca.

Rekomendasi:

```text
UI:
Inter / Geist / Plus Jakarta Sans

Arabic Quran:
Font khusus teks Al-Qur'an yang sesuai dengan sumber AlQuran Cloud API (quran-uthmani)
```

Hierarchy:

```text
Page Greeting:
28–32px / Bold

Section Title:
18–20px / Semi Bold

Card Title:
16px / Semi Bold

Body:
14–16px / Regular

Caption:
12–13px / Regular
```

Gunakan teks gelap di atas background terang dan putih di atas card hijau gelap.

---

## 5. Layout Utama

Target utama adalah smartphone.

```text
Max content width: 768px
Mobile horizontal padding: 16–20px
Card radius: 20–28px
Small card radius: 16–20px
Gap antar section: 16–24px
```

Struktur dashboard:

```text
Header
↓
Hero / Greeting Card
↓
Quick Actions
↓
Today's Progress
↓
Reading Sessions
↓
Continue Reading
↓
Rapel / Carry-Over
↓
Bottom Navigation
```

---

# 6. Dashboard

## 6.1 Header

Header sederhana.

Kiri:

```text
[Menu]
```

Tengah:

```text
Logo / App Name
1 Hari 1 Juz
```

Kanan:

```text
[Notification]
[Avatar]
```

Header menggunakan background ivory/putih dan sticky jika diperlukan.

---

## 6.2 Hero Card

Adaptasi dari hero banner hijau pada referensi.

Background:

```text
Emerald Dark
Gradient hijau gelap
```

Konten:

```text
Assalamu'alaikum

Mari lanjutkan bacaan
Al-Qur'an hari ini.

Target Hari Ini
12 / 20 halaman
```

CTA:

```text
[Lanjut Membaca]
```

Sisi kanan dapat menggunakan ilustrasi ringan bertema membaca Al-Qur'an.

Pada mobile kecil, ilustrasi dapat dibuat sebagai background dekoratif dengan opacity rendah agar tidak mengganggu teks.

---

## 6.3 Quick Actions

Section:

```text
Akses Cepat
```

Tampilkan 4 action card horizontal/grid:

### Mulai Baca

Icon:

```text
Open Quran
```

Subtitle:

```text
Lanjut halaman 213
```

### Sesi Hari Ini

Icon:

```text
Calendar / Checklist
```

Subtitle:

```text
6 dari 10 selesai
```

### Riwayat

Icon:

```text
History
```

Subtitle:

```text
Lihat aktivitas
```

### Statistik

Icon:

```text
Chart
```

Subtitle:

```text
Lihat progres
```

Setiap card menggunakan warna pastel berbeda dengan icon berbentuk lingkaran.

---

## 6.4 Today's Progress

Card besar dengan judul:

```text
Progres Hari Ini
```

Bagian kiri:

Circular progress.

```text
60%

12 / 20
halaman
```

Bagian kanan:

```text
6
Sesi Selesai

7
Hari Streak

4
Halaman Rapel
```

Gunakan icon kecil untuk setiap statistik.

Pada layar sempit, circular progress berada di atas dan statistik dalam grid 3 kolom di bawahnya.

---

## 6.5 Reading Sessions

Section:

```text
Sesi Hari Ini

[Lihat Semua]
```

Tampilkan sesi berdasarkan waktu sholat.

Contoh card:

```text
SUBUH

✓ Sebelum
2 halaman
Selesai

✓ Sesudah
2 halaman
Selesai
```

Card berikutnya:

```text
DZUHUR

● Sebelum
Sedang Berjalan

○ Sesudah
Belum
```

Status visual:

```text
Completed:
Hijau + check icon

In Progress:
Gold + pulse indicator

Pending:
Abu-abu

Skipped:
Merah lembut
```

Untuk dashboard, tampilkan maksimal beberapa sesi terdekat agar halaman tidak terlalu panjang.

Sediakan:

```text
[Lihat Semua Sesi]
```

---

## 6.6 Continue Reading

Card menyerupai section "Continue Learning" pada referensi.

Konten:

```text
Lanjut Membaca

Al-Qur'an
Halaman 213 • Juz 11

████████░░

35% Khatam

[Lanjutkan →]
```

Kiri dapat menggunakan icon/ilustrasi Al-Qur'an.

Progress bar menggunakan emerald.

CTA menggunakan soft emerald background.

---

## 6.7 Rapel / Carry-Over

Rapel ditampilkan sebagai satu total halaman, bukan rincian per sesi.

Jika terdapat carry-over:

```text
Rapel Bacaan

4 halaman

Otomatis ditambahkan ke target sesi berikutnya.
```

Gunakan card warna soft gold atau soft red, tetapi tetap lembut.

Jika tidak ada carry-over:

```text
Tidak ada rapel bacaan

Semua target sudah terpenuhi.
```

Gunakan visual positif berwarna hijau.

---

# 7. Halaman Semua Sesi

Header:

```text
Sesi Hari Ini
Selasa, 21 Juli 2026
```

Progress:

```text
12 / 20 halaman
6 / 10 sesi selesai
```

Daftar sesi:

```text
SUBUH

[Sebelum]
✓ Selesai
2 halaman • 6 menit

[Sesudah]
✓ Selesai
2 halaman • 5 menit
```

```text
DZUHUR

[Sebelum]
● Sedang membaca
Timer 04:32

[Sesudah]
○ Belum
Target 2 halaman
```

Action pada sesi pending:

```text
[Mulai Baca]
[Lewati]
```

---

# 8. Quran Reader

Reader harus lebih minimal dibanding dashboard.

Layout:

```text
Header
↓
Page Information
↓
Quran Content
↓
Reader Controls
```

Header:

```text
[←]

Juz 11
Halaman 213

[⋮]
```

Di bawah header:

```text
Sesi: Dzuhur • Sebelum
Target: 2 halaman

Timer
04:32
```

Area utama menampilkan teks Al-Qur'an dengan fokus tinggi pada keterbacaan.

Background:

```text
Warm Ivory / White
```

Navigasi bawah:

```text
[← Sebelumnya]

213 / 604

[Berikutnya →]
```

Sticky bottom action:

```text
[Selesai Membaca]
```

Timer harus tetap aktif ketika user berpindah halaman.

---

# 9. Modal Selesai Membaca

Saat user menekan selesai:

```text
Selesaikan Sesi?

Halaman dibaca
213 — 214

Total
2 halaman

Durasi
08:42
```

Action:

```text
[Koreksi]
[Simpan Sesi]
```

Jika ada carry-over:

```text
2 halaman tambahan akan digunakan
untuk melunasi rapel bacaan.
```

---

# 10. History

Header:

```text
Riwayat Membaca
```

Filter:

```text
[Hari Ini]
[Minggu Ini]
[Bulan Ini]
[Custom]
```

List:

```text
21 JULI 2026

Subuh • Sebelum
Halaman 209–210
2 halaman
06:12
✓ Selesai
```

Gunakan timeline/list card sederhana.

---

# 11. Statistics

Header:

```text
Statistik
```

Card utama:

```text
Khatam Progress

35%

Halaman 213 / 604
Juz 11
```

Section berikutnya:

```text
7 Hari Terakhir
```

Chart halaman per hari.

Section:

```text
Rata-rata Waktu Membaca
```

Statistik berdasarkan:

```text
Subuh
Dzuhur
Ashar
Maghrib
Isya
```

Section:

```text
Streak
7 hari
```

Section:

```text
Riwayat Khatam

Khatam #1
32 hari
```

---

# 12. Settings

Gunakan grouped settings card.

```text
Pengaturan
```

### Target Membaca

```text
Halaman per sesi
2 halaman
```

### Posisi Bacaan

```text
Halaman berikutnya
213
```

Action:

```text
[Koreksi Posisi]
```

### Mushaf

```text
Madinah
604 halaman
```

### Quran Source

```text
Quran API
```

### Timezone

```text
Asia/Jakarta
```

---

# 13. Bottom Navigation

Gunakan fixed bottom navigation seperti referensi.

5 menu:

```text
Home
Sessions
Reader
Stats
Settings
```

Icon:

```text
Home
Calendar Check
Book Open
Bar Chart
User/Settings
```

Active state:

```text
Emerald Green
```

Inactive:

```text
Gray
```

Reader dapat dibuat sedikit lebih menonjol sebagai primary navigation.

---

# 14. Components

Komponen utama:

```text
AppHeader
BottomNavigation
HeroCard
QuickActionCard
ProgressRing
DailyProgressCard
SessionCard
SessionStatusBadge
ContinueReadingCard
CarryOverCard
ProgressBar
QuranReader
ReaderTimer
ReaderNavigation
CompleteSessionModal
HistoryCard
StatsCard
KhatamProgressCard
SettingsGroup
```

---

# 15. UI States

Setiap halaman harus memiliki:

```text
Loading State
Empty State
Error State
Success State
```

Reader API error:

```text
Gagal memuat halaman Al-Qur'an.

[Coba Lagi]

atau

[Catat Bacaan Manual]
```

Session empty state:

```text
Belum ada sesi hari ini.
```

Carry-over empty state:

```text
Semua bacaan sudah terpenuhi.
Tidak ada rapel halaman.
```

---

# 16. Responsive Behavior

Prioritas:

```text
Mobile: 360px–480px
Tablet: 768px
Desktop: centered mobile/tablet layout
```

Pada desktop, aplikasi tidak perlu berubah menjadi dashboard desktop kompleks.

Gunakan container tengah:

```text
max-width: 768px
margin: auto
```

Hal ini mempertahankan pengalaman seperti aplikasi mobile.

---

# 17. Animation & Interaction

Gunakan animasi ringan:

- Progress ring animate saat dashboard dibuka.
- Card memiliki subtle press effect.
- Status selesai menggunakan check animation singkat.
- Timer menggunakan update real-time tanpa animasi berlebihan.
- Modal menggunakan slide-up pada mobile.
- Page transition ringan.

Hindari animasi dekoratif yang mengganggu aktivitas membaca.

---

# 18. Design Principles

Urutan prioritas desain:

```text
1. Mudah mulai membaca.
2. Posisi bacaan selalu terlihat.
3. Progres hari ini mudah dipahami.
4. Status 10 sesi jelas.
5. Rapel bacaan terlihat tanpa terasa menghukum.
6. Reader bersih dan bebas distraksi.
7. Navigasi dapat dilakukan dengan satu tangan.
```

Dashboard harus membuat user dalam beberapa detik memahami:

```text
Sudah baca berapa halaman?
Sesi mana yang belum selesai?
Sekarang harus mulai dari halaman berapa?
Apakah ada rapel?
Seberapa jauh progres khatam?
```

---

# 19. Ringkasan Visual Dashboard

```text
┌─────────────────────────────┐
│ ☰      1 Hari 1 Juz    🔔 👤│
├─────────────────────────────┤
│                             │
│ Assalamu'alaikum            │
│ Mari lanjutkan bacaan       │
│ Al-Qur'an hari ini          │
│                             │
│ 12 / 20 halaman             │
│ [ Lanjut Membaca ]          │
│                             │
├─────────────────────────────┤
│ Akses Cepat                 │
│                             │
│ [Quran] [Sesi] [Riwayat]    │
│ [Statistik]                 │
├─────────────────────────────┤
│ Progres Hari Ini            │
│                             │
│   60%     6      7      4   │
│          Sesi Streak Rapel  │
├─────────────────────────────┤
│ Sesi Hari Ini               │
│                             │
│ Subuh       ✓ ✓             │
│ Dzuhur      ● ○             │
│ Ashar       ○ ○             │
│                             │
│ [ Lihat Semua Sesi ]        │
├─────────────────────────────┤
│ Lanjut Membaca              │
│ Halaman 213 • Juz 11        │
│ ███████░░░ 35%              │
│                  [Lanjut →] │
├─────────────────────────────┤
│ Rapel Bacaan                │
│ 4 halaman                   │
├─────────────────────────────┤
│ 🏠    📅    📖    📊    ⚙️ │
└─────────────────────────────┘
```

---

## 20. Implementasi Design System

Gunakan Tailwind CSS dengan pendekatan reusable component.

Contoh token:

```text
Background:
bg-[#FAF9F6]

Primary:
bg-emerald-800
bg-emerald-700

Card:
bg-white
rounded-3xl
shadow-sm

Primary Button:
bg-emerald-700
text-white
rounded-2xl

Secondary Button:
bg-emerald-50
text-emerald-700
rounded-2xl
```

Konsistensi visual lebih penting daripada variasi.

Gunakan satu bahasa desain yang sama untuk seluruh aplikasi: **soft, modern, Islamic, mobile-first, dan berorientasi pada aktivitas membaca Al-Qur'an**.
