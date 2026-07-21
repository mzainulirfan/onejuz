import { v4 as uuidv4 } from "uuid";
import { storage } from "./storage";
import { DEFAULT_TIMEZONE, todayInTimeZone } from "./datetime";
import { completeActiveCycle, getOrInitActiveCycle } from "./khatam";
import {
  LAST_QURAN_PAGE,
  type AppSettings,
  type Prayer,
  type ReadingMode,
  type ReadingSession,
  type SessionType,
} from "./domain";

export { LAST_QURAN_PAGE };
const DEFAULT_PAGES_PER_SLOT = 2;

// Urutan 10 slot harian: 5 waktu sholat x (sebelum, sesudah).
const PRAYERS: Prayer[] = ["subuh", "dzuhur", "ashar", "maghrib", "isya"];
const SESSION_TYPES: SessionType[] = ["sebelum", "sesudah"];

function nowIso(): string {
  return new Date().toISOString();
}

// Mengembalikan settings, membuat default singleton jika belum ada.
export function getOrInitSettings(): AppSettings {
  const existing = storage.getSettings();
  if (existing) return existing;

  const now = nowIso();
  const settings: AppSettings = {
    id: uuidv4(),
    next_page: 1,
    pages_per_slot: DEFAULT_PAGES_PER_SLOT,
    carry_over_pages: 0,
    timezone: DEFAULT_TIMEZONE,
    mushaf_type: "madinah",
    quran_source: "alquran.cloud/quran-uthmani",
    created_at: now,
    updated_at: now,
  };
  storage.setSettings(settings);
  return settings;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const current = getOrInitSettings();
  const next: AppSettings = { ...current, ...patch, updated_at: nowIso() };
  storage.setSettings(next);
  return next;
}

function createDailySessions(
  date: string,
  basePerSlot: number,
): ReadingSession[] {
  const now = nowIso();
  const sessions: ReadingSession[] = [];
  for (const prayer of PRAYERS) {
    for (const session_type of SESSION_TYPES) {
      sessions.push({
        id: uuidv4(),
        date,
        prayer,
        session_type,
        base_target_pages: basePerSlot,
        actual_pages: 0,
        page_start: null,
        page_end: null,
        started_at: null,
        completed_at: null,
        duration_seconds: 0,
        status: "pending",
        reading_mode: null,
        note: null,
        created_at: now,
        updated_at: now,
      });
    }
  }
  return sessions;
}

// Lazy generation: pastikan 10 sesi untuk tanggal hari ini ada, buat jika
// belum. Mengembalikan sesi hari ini terurut sesuai urutan slot.
export function ensureTodaySessions(): {
  settings: AppSettings;
  today: string;
  sessions: ReadingSession[];
} {
  const settings = getOrInitSettings();
  const today = todayInTimeZone(settings.timezone);
  const all = storage.getSessions();
  const todaySessions = all.filter((s) => s.date === today);

  if (todaySessions.length === 0) {
    const created = createDailySessions(today, settings.pages_per_slot);
    storage.setSessions([...all, ...created]);
    return { settings, today, sessions: sortSessions(created) };
  }
  return { settings, today, sessions: sortSessions(todaySessions) };
}

function slotIndex(s: ReadingSession): number {
  const p = PRAYERS.indexOf(s.prayer);
  const t = SESSION_TYPES.indexOf(s.session_type);
  return p * 2 + t;
}

export function sortSessions(sessions: ReadingSession[]): ReadingSession[] {
  return [...sessions].sort((a, b) => slotIndex(a) - slotIndex(b));
}

// Target efektif sebuah sesi = target dasar + seluruh carry-over saat ini.
export function effectiveTarget(
  session: ReadingSession,
  settings: AppSettings,
): number {
  return session.base_target_pages + settings.carry_over_pages;
}

export function getSessionById(id: string): ReadingSession | null {
  return storage.getSessions().find((s) => s.id === id) ?? null;
}

// Sesi pending berikutnya sesuai urutan slot untuk hari ini.
export function nextPendingSession(): ReadingSession | null {
  const { sessions } = ensureTodaySessions();
  return sessions.find((s) => s.status === "pending") ?? null;
}

// Menandai sesi mulai dibaca: set started_at (timestamp absolut) & in_progress.
export function startSession(sessionId: string): ReadingSession | null {
  const all = storage.getSessions();
  const idx = all.findIndex((s) => s.id === sessionId);
  if (idx === -1) return null;
  const session = all[idx];
  const now = nowIso();
  const updated: ReadingSession = {
    ...session,
    status: "in_progress",
    // Jangan reset started_at bila sesi sudah berjalan (mis. setelah refresh).
    started_at: session.started_at ?? now,
    reading_mode: session.reading_mode ?? "reader",
    updated_at: now,
  };
  all[idx] = updated;
  storage.setSessions(all);
  return updated;
}

export interface CompleteSessionInput {
  sessionId: string;
  pageStart: number;
  pageEnd: number;
  actualPages: number;
  readingMode?: ReadingMode;
  note?: string | null;
}

// Menyelesaikan sesi: menyimpan hasil baca, mengurangi carry-over lebih dulu
// lalu sisanya memenuhi target normal, dan memajukan next_page. Memicu
// penyelesaian siklus khatam bila halaman terakhir tercapai.
export function completeSession(input: CompleteSessionInput): void {
  const all = storage.getSessions();
  const idx = all.findIndex((s) => s.id === input.sessionId);
  if (idx === -1) return;
  const session = all[idx];

  const now = nowIso();
  const startedAt = session.started_at ?? now;
  const duration = Math.max(
    0,
    Math.floor((Date.parse(now) - Date.parse(startedAt)) / 1000),
  );

  all[idx] = {
    ...session,
    status: "completed",
    actual_pages: input.actualPages,
    page_start: input.pageStart,
    page_end: input.pageEnd,
    started_at: startedAt,
    completed_at: now,
    duration_seconds: duration,
    reading_mode: input.readingMode ?? session.reading_mode ?? "reader",
    note: input.note ?? session.note,
    updated_at: now,
  };
  storage.setSessions(all);

  const settings = getOrInitSettings();

  // Alokasi halaman: lunasi carry-over dulu, sisanya untuk target normal.
  // Kekurangan dari target normal menambah carry-over kembali.
  const afterCarry = input.actualPages - settings.carry_over_pages;
  let newCarry: number;
  if (afterCarry >= 0) {
    const shortfall = Math.max(0, session.base_target_pages - afterCarry);
    newCarry = shortfall;
  } else {
    // Carry-over belum lunas + target normal belum tersentuh.
    newCarry = -afterCarry + session.base_target_pages;
  }

  // Majukan posisi baca; bungkus & selesaikan khatam saat mencapai akhir.
  let nextPage = input.pageEnd + 1;
  if (nextPage > LAST_QURAN_PAGE) {
    completeActiveCycle();
    getOrInitActiveCycle();
    nextPage = 1;
  }

  updateSettings({ carry_over_pages: newCarry, next_page: nextPage });
}

// Melewati sesi: tandai skipped dan tambahkan target dasarnya ke carry-over.
export function skipSession(sessionId: string): void {
  const all = storage.getSessions();
  const idx = all.findIndex((s) => s.id === sessionId);
  if (idx === -1) return;
  const session = all[idx];
  if (session.status === "skipped" || session.status === "completed") return;

  const now = nowIso();
  all[idx] = { ...session, status: "skipped", updated_at: now };
  storage.setSessions(all);

  const settings = getOrInitSettings();
  updateSettings({
    carry_over_pages: settings.carry_over_pages + session.base_target_pages,
  });
}
