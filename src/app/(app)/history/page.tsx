"use client";

import { useEffect, useMemo, useState } from "react";
import type { ReadingSession } from "@/lib/domain";
import { storage } from "@/lib/storage";
import { getOrInitSettings } from "@/lib/sessions";
import { formatDuration, formatTanggalPanjang, todayInTimeZone } from "@/lib/datetime";

const PRAYER_LABEL: Record<string, string> = {
  subuh: "Subuh",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya",
};

const STATUS_LABEL: Record<string, string> = {
  pending: "Belum",
  in_progress: "Berjalan",
  completed: "Selesai",
  skipped: "Dilewati",
};

type Period = "today" | "week" | "month" | "all";

const PERIODS: { key: Period; label: string }[] = [
  { key: "today", label: "Hari Ini" },
  { key: "week", label: "Minggu Ini" },
  { key: "month", label: "Bulan Ini" },
  { key: "all", label: "Semua" },
];

function daysBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split("-").map(Number);
  const [by, bm, bd] = b.split("-").map(Number);
  return Math.round(
    (new Date(ay, am - 1, ad).getTime() - new Date(by, bm - 1, bd).getTime()) /
      86400000,
  );
}

export default function HistoryPage() {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [today, setToday] = useState("");
  const [period, setPeriod] = useState<Period>("week");

  useEffect(() => {
    const settings = getOrInitSettings();
    setToday(todayInTimeZone(settings.timezone));
    setSessions(storage.getSessions());
  }, []);

  const filtered = useMemo(() => {
    const items = sessions.filter(
      (s) => s.status === "completed" || s.status === "skipped",
    );
    const inPeriod = items.filter((s) => {
      if (period === "all") return true;
      const diff = daysBetween(today, s.date);
      if (period === "today") return diff === 0;
      if (period === "week") return diff >= 0 && diff < 7;
      if (period === "month") return diff >= 0 && diff < 31;
      return true;
    });
    return inPeriod.sort((a, b) =>
      b.date === a.date
        ? b.updated_at.localeCompare(a.updated_at)
        : b.date.localeCompare(a.date),
    );
  }, [sessions, period, today]);

  const grouped = useMemo(() => {
    const map = new Map<string, ReadingSession[]>();
    for (const s of filtered) {
      const list = map.get(s.date) ?? [];
      list.push(s);
      map.set(s.date, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  return (
    <main className="flex flex-col gap-4 px-5 py-6">
      <h1 className="text-2xl font-semibold text-emerald-dark">
        Riwayat Membaca
      </h1>

      <div className="flex gap-2 overflow-x-auto">
        {PERIODS.map((p) => (
          <button
            key={p.key}
            onClick={() => setPeriod(p.key)}
            className={`whitespace-nowrap rounded-full px-4 py-1.5 text-sm ${
              period === p.key
                ? "bg-emerald-brand text-white"
                : "bg-zinc-100 text-zinc-600"
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {grouped.length === 0 ? (
        <p className="mt-8 text-center text-sm text-zinc-400">
          Belum ada riwayat pada periode ini.
        </p>
      ) : (
        grouped.map(([date, items]) => (
          <section key={date} className="flex flex-col gap-2">
            <h2 className="mt-2 text-xs font-medium uppercase tracking-wide text-zinc-400">
              {formatTanggalPanjang(date)}
            </h2>
            {items.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl bg-white p-4 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <p className="font-medium text-zinc-800">
                    {PRAYER_LABEL[s.prayer]} · {s.session_type}
                  </p>
                  <span
                    className={`text-sm ${
                      s.status === "completed"
                        ? "text-emerald-brand"
                        : "text-zinc-400"
                    }`}
                  >
                    {s.status === "completed" ? "✓ " : ""}
                    {STATUS_LABEL[s.status]}
                  </span>
                </div>
                {s.status === "completed" && (
                  <p className="mt-1 text-sm text-zinc-500">
                    Halaman {s.page_start}–{s.page_end} · {s.actual_pages}{" "}
                    halaman · {formatDuration(s.duration_seconds)} ·{" "}
                    {s.reading_mode === "manual" ? "Manual" : "Reader"}
                  </p>
                )}
              </div>
            ))}
          </section>
        ))
      )}
    </main>
  );
}
