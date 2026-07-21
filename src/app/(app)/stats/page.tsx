"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import { LAST_QURAN_PAGE, type AppSettings, type KhatamCycle } from "@/lib/domain";
import { getOrInitSettings } from "@/lib/sessions";
import { getOrInitActiveCycle, khatamPercent } from "@/lib/khatam";
import { storage } from "@/lib/storage";
import {
  avgDurationByPrayer,
  currentStreak,
  pagesLastNDays,
  totalPagesRead,
  type DailyPages,
  type PrayerAvg,
} from "@/lib/stats";
import { formatDuration } from "@/lib/datetime";

function daysSince(startIso: string, endIso: string): number {
  return Math.max(
    1,
    Math.round((Date.parse(endIso) - Date.parse(startIso)) / 86400000),
  );
}

export default function StatsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [chart, setChart] = useState<DailyPages[]>([]);
  const [prayerAvg, setPrayerAvg] = useState<PrayerAvg[]>([]);
  const [streak, setStreak] = useState(0);
  const [total, setTotal] = useState(0);
  const [cycles, setCycles] = useState<KhatamCycle[]>([]);

  useEffect(() => {
    const s = getOrInitSettings();
    getOrInitActiveCycle();
    setSettings(s);
    setChart(pagesLastNDays(7, s.timezone));
    setPrayerAvg(avgDurationByPrayer());
    setStreak(currentStreak(s.timezone));
    setTotal(totalPagesRead());
    setCycles(storage.getKhatamCycles());
  }, []);

  const activeCycle = useMemo(
    () => cycles.find((c) => c.status === "active"),
    [cycles],
  );

  if (!settings) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }

  const percent = khatamPercent(settings.next_page);
  const currentPage = Math.min(settings.next_page, LAST_QURAN_PAGE);

  return (
    <main className="flex flex-col gap-5 px-5 py-6">
      <h1 className="text-2xl font-semibold text-emerald-dark">Statistik</h1>

      <section className="rounded-3xl bg-emerald-dark p-5 text-white shadow-sm">
        <p className="text-sm text-emerald-soft">Progres Khatam</p>
        <p className="mt-1 text-4xl font-semibold">{percent}%</p>
        <p className="mt-1 text-sm text-emerald-soft">
          Halaman {currentPage} / {LAST_QURAN_PAGE}
        </p>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-emerald-soft transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        {activeCycle && (
          <p className="mt-3 text-sm text-emerald-soft">
            Khatam #{activeCycle.cycle_number} · sedang berjalan
          </p>
        )}
      </section>

      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <p className="text-sm text-zinc-500">Streak Target</p>
          <p className="text-2xl font-semibold text-emerald-dark">
            {streak} hari
          </p>
        </div>
        <div className="rounded-3xl bg-white p-4 shadow-sm">
          <p className="text-sm text-zinc-500">Total Dibaca</p>
          <p className="text-2xl font-semibold text-emerald-dark">
            {total} hal
          </p>
        </div>
      </div>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-zinc-800">7 Hari Terakhir</h2>
        <div className="h-40 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chart}>
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                fontSize={12}
                stroke="#a1a1aa"
              />
              <Tooltip
                cursor={{ fill: "#f0fdf4" }}
                formatter={(v) => [`${v} halaman`, "Dibaca"]}
              />
              <Bar dataKey="pages" fill="#047857" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-zinc-800">
          Rata-rata Durasi per Sholat
        </h2>
        <ul className="flex flex-col gap-2">
          {prayerAvg.map((p) => (
            <li
              key={p.prayer}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-zinc-600">{p.label}</span>
              <span className="font-medium text-zinc-800">
                {p.avgSeconds > 0 ? formatDuration(p.avgSeconds) : "-"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold text-zinc-800">Riwayat Khatam</h2>
        <ul className="flex flex-col gap-2">
          {cycles.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between text-sm"
            >
              <span className="text-zinc-600">Khatam #{c.cycle_number}</span>
              <span className="font-medium text-zinc-800">
                {c.status === "active"
                  ? "Sedang berjalan"
                  : c.completed_at
                    ? `${daysSince(c.started_at, c.completed_at)} hari`
                    : "Selesai"}
              </span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
