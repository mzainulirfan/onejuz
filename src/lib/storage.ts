import { z } from "zod";
import {
  SCHEMA_VERSION,
  appSettingsSchema,
  authSchema,
  khatamCycleSchema,
  readingSessionSchema,
  type AppSettings,
  type Auth,
  type KhatamCycle,
  type ReadingSession,
} from "./domain";

// Namespace key localStorage. Semua akses data lewat modul ini agar tetap
// tervalidasi dan aman untuk export/import serta migrasi schemaVersion.
export const KEYS = {
  sessions: "1juz:sessions",
  settings: "1juz:settings",
  khatamCycles: "1juz:khatamCycles",
  auth: "1juz:auth",
  schemaVersion: "1juz:schemaVersion",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

function readRaw(key: string): string | null {
  if (!isBrowser()) return null;
  return window.localStorage.getItem(key);
}

function writeRaw(key: string, value: string): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(key, value);
}

function removeRaw(key: string): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(key);
}

// Membaca koleksi array tervalidasi. Data yang gagal validasi dibuang agar
// satu entri korup tidak merusak seluruh koleksi.
function readArray<T>(key: string, schema: z.ZodType<T>): T[] {
  const raw = readRaw(key);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const result: T[] = [];
    for (const item of parsed) {
      const check = schema.safeParse(item);
      if (check.success) result.push(check.data);
    }
    return result;
  } catch {
    return [];
  }
}

function writeArray<T>(key: string, value: T[]): void {
  writeRaw(key, JSON.stringify(value));
}

function readObject<T>(key: string, schema: z.ZodType<T>): T | null {
  const raw = readRaw(key);
  if (!raw) return null;
  try {
    const check = schema.safeParse(JSON.parse(raw));
    return check.success ? check.data : null;
  } catch {
    return null;
  }
}

function writeObject<T>(key: string, value: T): void {
  writeRaw(key, JSON.stringify(value));
}

export const storage = {
  // Sessions
  getSessions(): ReadingSession[] {
    return readArray(KEYS.sessions, readingSessionSchema);
  },
  setSessions(sessions: ReadingSession[]): void {
    writeArray(KEYS.sessions, sessions);
  },

  // Settings (singleton)
  getSettings(): AppSettings | null {
    return readObject(KEYS.settings, appSettingsSchema);
  },
  setSettings(settings: AppSettings): void {
    writeObject(KEYS.settings, settings);
  },

  // Khatam cycles
  getKhatamCycles(): KhatamCycle[] {
    return readArray(KEYS.khatamCycles, khatamCycleSchema);
  },
  setKhatamCycles(cycles: KhatamCycle[]): void {
    writeArray(KEYS.khatamCycles, cycles);
  },

  // Auth
  getAuth(): Auth | null {
    return readObject(KEYS.auth, authSchema);
  },
  setAuth(auth: Auth): void {
    writeObject(KEYS.auth, auth);
  },

  getSchemaVersion(): number {
    const raw = readRaw(KEYS.schemaVersion);
    const n = raw ? Number(raw) : 0;
    return Number.isFinite(n) ? n : 0;
  },
  setSchemaVersion(version: number): void {
    writeRaw(KEYS.schemaVersion, String(version));
  },

  clearAll(): void {
    for (const key of Object.values(KEYS)) removeRaw(key);
  },
};

// Bentuk file export/import.
export const exportBundleSchema = z.object({
  schemaVersion: z.number().int(),
  exportedAt: z.string(),
  data: z.object({
    sessions: z.array(readingSessionSchema),
    settings: appSettingsSchema.nullable(),
    khatamCycles: z.array(khatamCycleSchema),
    auth: authSchema.nullable(),
  }),
});
export type ExportBundle = z.infer<typeof exportBundleSchema>;

export function exportAll(): ExportBundle {
  return {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    data: {
      sessions: storage.getSessions(),
      settings: storage.getSettings(),
      khatamCycles: storage.getKhatamCycles(),
      auth: storage.getAuth(),
    },
  };
}

export type ImportResult =
  | { ok: true }
  | { ok: false; error: string };

// Memvalidasi lalu menimpa seluruh data dari bundle hasil export.
export function importAll(input: unknown): ImportResult {
  const parsed = exportBundleSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: "Format file tidak valid." };
  }
  const { data } = parsed.data;
  storage.setSessions(data.sessions);
  if (data.settings) storage.setSettings(data.settings);
  storage.setKhatamCycles(data.khatamCycles);
  if (data.auth) storage.setAuth(data.auth);
  storage.setSchemaVersion(SCHEMA_VERSION);
  return { ok: true };
}

// Menjalankan migrasi bertahap jika versi tersimpan lebih lama. Dipanggil
// sekali saat aplikasi dimuat di client.
export function runMigrations(): void {
  if (!isBrowser()) return;
  const current = storage.getSchemaVersion();
  if (current === SCHEMA_VERSION) return;

  // Belum ada migrasi antar-versi karena baru v1. Saat SCHEMA_VERSION naik,
  // tambahkan langkah transformasi di sini secara bertahap.

  storage.setSchemaVersion(SCHEMA_VERSION);
}
