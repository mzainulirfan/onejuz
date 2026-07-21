import { v4 as uuidv4 } from "uuid";
import { storage } from "./storage";
import { LAST_QURAN_PAGE, type KhatamCycle } from "./domain";

function nowIso(): string {
  return new Date().toISOString();
}

// Mengembalikan siklus khatam aktif, membuat siklus #1 jika belum ada.
export function getOrInitActiveCycle(): KhatamCycle {
  const cycles = storage.getKhatamCycles();
  const active = cycles.find((c) => c.status === "active");
  if (active) return active;

  const now = nowIso();
  const cycle: KhatamCycle = {
    id: uuidv4(),
    cycle_number: cycles.length + 1,
    start_page: 1,
    end_page: LAST_QURAN_PAGE,
    started_at: now,
    completed_at: null,
    status: "active",
    created_at: now,
    updated_at: now,
  };
  storage.setKhatamCycles([...cycles, cycle]);
  return cycle;
}

// Menandai siklus aktif selesai dan membuka siklus baru. Dipanggil ketika
// halaman terakhir mushaf telah dibaca.
export function completeActiveCycle(): void {
  const cycles = storage.getKhatamCycles();
  const idx = cycles.findIndex((c) => c.status === "active");
  if (idx === -1) return;
  const now = nowIso();
  cycles[idx] = {
    ...cycles[idx],
    status: "completed",
    completed_at: now,
    updated_at: now,
  };
  storage.setKhatamCycles(cycles);
}

// Persentase progres khatam siklus aktif berdasarkan next_page.
export function khatamPercent(nextPage: number): number {
  const read = Math.max(0, Math.min(nextPage - 1, LAST_QURAN_PAGE));
  return Math.round((read / LAST_QURAN_PAGE) * 100);
}
