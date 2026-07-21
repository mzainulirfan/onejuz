import { z } from "zod";

// Skema versi terkini untuk data localStorage. Naikkan saat struktur berubah
// agar migrasi dapat dijalankan di storage layer.
export const SCHEMA_VERSION = 1;

// Total halaman Mushaf Madinah (source of truth progres khatam).
export const LAST_QURAN_PAGE = 604;

export const prayerSchema = z.enum([
  "subuh",
  "dzuhur",
  "ashar",
  "maghrib",
  "isya",
]);
export type Prayer = z.infer<typeof prayerSchema>;

export const sessionTypeSchema = z.enum(["sebelum", "sesudah"]);
export type SessionType = z.infer<typeof sessionTypeSchema>;

export const sessionStatusSchema = z.enum([
  "pending",
  "in_progress",
  "completed",
  "skipped",
]);
export type SessionStatus = z.infer<typeof sessionStatusSchema>;

export const readingModeSchema = z.enum(["reader", "manual"]);
export type ReadingMode = z.infer<typeof readingModeSchema>;

export const readingSessionSchema = z.object({
  id: z.string(),
  // Tanggal lokal aplikasi (YYYY-MM-DD) berdasarkan timezone di AppSettings.
  date: z.string(),
  prayer: prayerSchema,
  session_type: sessionTypeSchema,
  base_target_pages: z.number().int().nonnegative(),
  actual_pages: z.number().int().nonnegative(),
  page_start: z.number().int().positive().nullable(),
  page_end: z.number().int().positive().nullable(),
  started_at: z.string().nullable(),
  completed_at: z.string().nullable(),
  duration_seconds: z.number().int().nonnegative(),
  status: sessionStatusSchema,
  reading_mode: readingModeSchema.nullable(),
  note: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type ReadingSession = z.infer<typeof readingSessionSchema>;

export const appSettingsSchema = z.object({
  id: z.string(),
  // Halaman berikutnya yang harus dibaca (1-604).
  next_page: z.number().int().positive(),
  // Target halaman per slot sesi (default 2).
  pages_per_slot: z.number().int().positive(),
  // Total rapel/carry-over yang masih outstanding.
  carry_over_pages: z.number().int().nonnegative(),
  timezone: z.string(),
  mushaf_type: z.string(),
  quran_source: z.string(),
  created_at: z.string(),
  updated_at: z.string(),
});
export type AppSettings = z.infer<typeof appSettingsSchema>;

export const khatamStatusSchema = z.enum(["active", "completed"]);
export type KhatamStatus = z.infer<typeof khatamStatusSchema>;

export const khatamCycleSchema = z.object({
  id: z.string(),
  cycle_number: z.number().int().positive(),
  start_page: z.number().int().positive(),
  end_page: z.number().int().positive(),
  started_at: z.string(),
  completed_at: z.string().nullable(),
  status: khatamStatusSchema,
  created_at: z.string(),
  updated_at: z.string(),
});
export type KhatamCycle = z.infer<typeof khatamCycleSchema>;

export const authSchema = z.object({
  // Hash SHA-256 dari salt + passcode. Bukan keamanan sungguhan, hanya
  // penghalang ringan sesuai PRD.
  passcodeHash: z.string(),
  salt: z.string(),
});
export type Auth = z.infer<typeof authSchema>;
