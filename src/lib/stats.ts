import { storage } from "./storage";
import { todayInTimeZone } from "./datetime";
import { DEFAULT_TIMEZONE } from "./datetime";
import type { Prayer, ReadingSession } from "./domain";

function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d + days);
  const yy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export interface DailyPages {
  date: string;
  label: string;
  pages: number;
}

// Total halaman selesai per hari untuk N hari terakhir (termasuk hari ini).
export function pagesLastNDays(
  n: number,
  timezone: string = DEFAULT_TIMEZONE,
): DailyPages[] {
  const sessions = storage.getSessions();
  const today = todayInTimeZone(timezone);
  const result: DailyPages[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const date = addDays(today, -i);
    const pages = sessions
      .filter((s) => s.date === date && s.status === "completed")
      .reduce((sum, s) => sum + s.actual_pages, 0);
    const [, , dd] = date.split("-");
    result.push({ date, label: dd, pages });
  }
  return result;
}

const PRAYER_LABEL: Record<Prayer, string> = {
  subuh: "Subuh",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya",
};

export interface PrayerAvg {
  prayer: Prayer;
  label: string;
  avgSeconds: number;
}

// Rata-rata durasi baca per waktu sholat (hanya sesi selesai).
export function avgDurationByPrayer(): PrayerAvg[] {
  const sessions = storage
    .getSessions()
    .filter((s) => s.status === "completed" && s.duration_seconds > 0);
  const prayers: Prayer[] = ["subuh", "dzuhur", "ashar", "maghrib", "isya"];
  return prayers.map((prayer) => {
    const items = sessions.filter((s) => s.prayer === prayer);
    const total = items.reduce((sum, s) => sum + s.duration_seconds, 0);
    return {
      prayer,
      label: PRAYER_LABEL[prayer],
      avgSeconds: items.length ? Math.round(total / items.length) : 0,
    };
  });
}

// Streak hari berturut memenuhi target harian (semua sesi non-skip selesai
// dengan total halaman >= target hari itu), dihitung mundur dari hari ini.
export function currentStreak(timezone: string = DEFAULT_TIMEZONE): number {
  const sessions = storage.getSessions();
  const byDate = new Map<string, ReadingSession[]>();
  for (const s of sessions) {
    const list = byDate.get(s.date) ?? [];
    list.push(s);
    byDate.set(s.date, list);
  }

  let streak = 0;
  const today = todayInTimeZone(timezone);
  for (let i = 0; ; i++) {
    const date = addDays(today, -i);
    const day = byDate.get(date);
    if (!day || day.length === 0) break;
    const target = day.reduce((sum, s) => sum + s.base_target_pages, 0);
    const done = day
      .filter((s) => s.status === "completed")
      .reduce((sum, s) => sum + s.actual_pages, 0);
    if (target > 0 && done >= target) streak++;
    else break;
  }
  return streak;
}

export function totalPagesRead(): number {
  return storage
    .getSessions()
    .filter((s) => s.status === "completed")
    .reduce((sum, s) => sum + s.actual_pages, 0);
}
