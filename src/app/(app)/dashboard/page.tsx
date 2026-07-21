"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { AppSettings, ReadingSession } from "@/lib/domain";
import {
  ensureTodaySessions,
  getOrInitSettings,
  skipSession,
} from "@/lib/sessions";
import { formatTanggalPanjang } from "@/lib/datetime";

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

export default function DashboardPage() {
  const [sessions, setSessions] = useState<ReadingSession[]>([]);
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [today, setToday] = useState("");

  const refresh = useCallback(() => {
    const { sessions, settings, today } = ensureTodaySessions();
    setSessions(sessions);
    setSettings(settings);
    setToday(today);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!settings) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }

  const targetPerDay = sessions.reduce(
    (sum, s) => sum + s.base_target_pages,
    0,
  );
  const donePages = sessions.reduce((sum, s) => sum + s.actual_pages, 0);
  const doneSessions = sessions.filter((s) => s.status === "completed").length;
  const percent =
    targetPerDay > 0 ? Math.min(100, Math.round((donePages / targetPerDay) * 100)) : 0;

  function handleSkip(id: string) {
    skipSession(id);
    refresh();
  }

  return (
    <main className="flex flex-col gap-5 px-5 py-6">
      <header>
        <p className="text-sm text-zinc-500">{formatTanggalPanjang(today)}</p>
        <h1 className="text-2xl font-semibold text-emerald-dark">
          Assalamu&apos;alaikum
        </h1>
        <p className="text-sm text-zinc-600">Mari lanjutkan bacaan hari ini.</p>
      </header>

      <section className="rounded-3xl bg-emerald-dark p-5 text-white shadow-sm">
        <p className="text-sm text-emerald-soft">Progres Hari Ini</p>
        <p className="mt-1 text-3xl font-semibold">
          {donePages} / {targetPerDay}{" "}
          <span className="text-base font-normal">halaman</span>
        </p>
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/20">
          <div
            className="h-full rounded-full bg-emerald-soft transition-all"
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="mt-4 flex justify-between text-center text-sm">
          <div>
            <p className="text-lg font-semibold">{doneSessions}</p>
            <p className="text-emerald-soft">Sesi</p>
          </div>
          <div>
            <p className="text-lg font-semibold">{percent}%</p>
            <p className="text-emerald-soft">Progres</p>
          </div>
          <div>
            <p className="text-lg font-semibold">{settings.carry_over_pages}</p>
            <p className="text-emerald-soft">Rapel</p>
          </div>
        </div>
        <Link
          href="/reader"
          className="mt-4 block rounded-2xl bg-white py-2.5 text-center font-medium text-emerald-dark"
        >
          Lanjut Membaca
        </Link>
      </section>

      {settings.carry_over_pages > 0 ? (
        <section className="rounded-3xl border border-amber-200 bg-amber-50 p-4">
          <p className="font-medium text-amber-800">Rapel Bacaan</p>
          <p className="text-2xl font-semibold text-amber-900">
            {settings.carry_over_pages} halaman
          </p>
          <p className="mt-1 text-sm text-amber-700">
            Otomatis ditambahkan ke target sesi berikutnya.
          </p>
        </section>
      ) : (
        <section className="rounded-3xl border border-emerald-100 bg-soft-green p-4">
          <p className="font-medium text-emerald-brand">
            Tidak ada rapel bacaan
          </p>
          <p className="mt-1 text-sm text-emerald-700">
            Semua target sudah terpenuhi.
          </p>
        </section>
      )}

      <section>
        <h2 className="mb-3 font-semibold text-zinc-800">Sesi Hari Ini</h2>
        <ul className="flex flex-col gap-2">
          {sessions.map((s) => (
            <li
              key={s.id}
              className="flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm"
            >
              <div>
                <p className="font-medium text-zinc-800">
                  {PRAYER_LABEL[s.prayer]} · {s.session_type}
                </p>
                <p className="text-sm text-zinc-500">
                  {s.base_target_pages} halaman · {STATUS_LABEL[s.status]}
                </p>
              </div>
              {s.status === "pending" && (
                <div className="flex gap-2">
                  <Link
                    href={`/reader?session=${s.id}`}
                    className="rounded-xl bg-emerald-soft px-3 py-1.5 text-sm font-medium text-emerald-dark"
                  >
                    Mulai
                  </Link>
                  <button
                    onClick={() => handleSkip(s.id)}
                    className="rounded-xl bg-zinc-100 px-3 py-1.5 text-sm text-zinc-500"
                  >
                    Lewati
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
