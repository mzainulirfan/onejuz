"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { LAST_QURAN_PAGE, type ReadingSession } from "@/lib/domain";
import {
  completeSession,
  getOrInitSettings,
  getSessionById,
  nextPendingSession,
  startSession,
} from "@/lib/sessions";
import { useQuranPage, usePrefetchQuranPage } from "@/lib/quran";
import { formatDuration } from "@/lib/datetime";

const PRAYER_LABEL: Record<string, string> = {
  subuh: "Subuh",
  dzuhur: "Dzuhur",
  ashar: "Ashar",
  maghrib: "Maghrib",
  isya: "Isya",
};

export function ReaderView() {
  const router = useRouter();
  const params = useSearchParams();
  const requestedId = params.get("session");

  const [session, setSession] = useState<ReadingSession | null>(null);
  const [startPage, setStartPage] = useState(1);
  const [page, setPage] = useState(1);
  const [furthest, setFurthest] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [noSession, setNoSession] = useState(false);

  // Resolusi sesi & inisialisasi posisi baca dari next_page.
  useEffect(() => {
    const resolved = requestedId
      ? getSessionById(requestedId)
      : nextPendingSession();
    if (!resolved) {
      setNoSession(true);
      return;
    }
    const started = startSession(resolved.id) ?? resolved;
    const settings = getOrInitSettings();
    setSession(started);
    setStartPage(settings.next_page);
    setPage(settings.next_page);
    setFurthest(settings.next_page);
  }, [requestedId]);

  // Timer berbasis started_at absolut agar tahan refresh & pindah halaman.
  useEffect(() => {
    if (!session?.started_at) return;
    const startMs = Date.parse(session.started_at);
    const tick = () =>
      setElapsed(Math.max(0, Math.floor((Date.now() - startMs) / 1000)));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [session?.started_at]);

  const { data, isLoading, isError } = useQuranPage(page);
  const prefetch = usePrefetchQuranPage();

  // Prefetch halaman berikutnya.
  useEffect(() => {
    prefetch(page + 1);
  }, [page, prefetch]);

  const goPrev = useCallback(() => {
    setPage((p) => Math.max(1, p - 1));
  }, []);

  const goNext = useCallback(() => {
    setPage((p) => {
      const np = Math.min(LAST_QURAN_PAGE, p + 1);
      setFurthest((f) => Math.max(f, np));
      return np;
    });
  }, []);

  // Halaman yang diajukan: furthest - start + 1 (mundur tidak menambah).
  const proposedPages = Math.max(1, furthest - startPage + 1);

  if (noSession) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-zinc-600">Semua sesi hari ini sudah selesai.</p>
        <button
          onClick={() => router.replace("/dashboard")}
          className="rounded-2xl bg-emerald-brand px-5 py-2.5 font-medium text-white"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <header className="flex items-center justify-between px-5 py-4">
        <button
          onClick={() => router.replace("/dashboard")}
          className="text-xl text-zinc-500"
          aria-label="Kembali"
        >
          ←
        </button>
        <div className="text-center">
          <p className="text-sm text-zinc-500">Juz {data?.juz ?? "-"}</p>
          <p className="font-semibold text-emerald-dark">Halaman {page}</p>
        </div>
        <span className="w-5" />
      </header>

      <div className="flex items-center justify-between border-y border-zinc-100 bg-white px-5 py-3 text-sm">
        <div>
          <p className="text-zinc-500">
            {PRAYER_LABEL[session.prayer]} · {session.session_type}
          </p>
          <p className="text-zinc-400">
            Target {session.base_target_pages} halaman
          </p>
        </div>
        <div className="text-right">
          <p className="font-mono text-lg font-semibold text-emerald-dark">
            {formatDuration(elapsed)}
          </p>
          <p className="text-zinc-400">Timer</p>
        </div>
      </div>

      <main className="flex-1 overflow-y-auto px-5 py-6">
        {isLoading && (
          <p className="text-center text-sm text-zinc-500">Memuat halaman...</p>
        )}
        {isError && (
          <p className="text-center text-sm text-red-500">
            Gagal memuat teks. Periksa koneksi lalu coba lagi.
          </p>
        )}
        {data && (
          <p
            dir="rtl"
            lang="ar"
            className="text-right text-3xl leading-[2.6] text-zinc-800 font-arabic"
          >
            {data.ayahs.map((a) => (
              <span key={a.number}>
                {a.text}
                <span className="mx-1 text-base text-emerald-brand">
                  ﴿{a.numberInSurah}﴾
                </span>{" "}
              </span>
            ))}
          </p>
        )}
      </main>

      <div className="flex items-center justify-between px-5 py-3">
        <button
          onClick={goPrev}
          disabled={page <= 1}
          className="rounded-xl bg-zinc-100 px-4 py-2 text-sm text-zinc-600 disabled:opacity-40"
        >
          ← Sebelumnya
        </button>
        <span className="text-sm text-zinc-500">
          {page} / {LAST_QURAN_PAGE}
        </span>
        <button
          onClick={goNext}
          disabled={page >= LAST_QURAN_PAGE}
          className="rounded-xl bg-zinc-100 px-4 py-2 text-sm text-zinc-600 disabled:opacity-40"
        >
          Berikutnya →
        </button>
      </div>

      <div className="sticky bottom-0 border-t border-zinc-100 bg-white p-4">
        <button
          onClick={() => setShowModal(true)}
          className="w-full rounded-2xl bg-emerald-brand py-3 font-medium text-white"
        >
          Selesai Membaca
        </button>
      </div>

      {showModal && (
        <CompleteModal
          session={session}
          startPage={startPage}
          endPage={furthest}
          proposedPages={proposedPages}
          onClose={() => setShowModal(false)}
          onSaved={() => router.replace("/dashboard")}
        />
      )}
    </div>
  );
}

function CompleteModal({
  session,
  startPage,
  endPage,
  proposedPages,
  onClose,
  onSaved,
}: {
  session: ReadingSession;
  startPage: number;
  endPage: number;
  proposedPages: number;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [s, setS] = useState(startPage);
  const [e, setE] = useState(endPage);

  const pages = useMemo(() => Math.max(1, e - s + 1), [s, e]);
  const savedRef = useRef(false);

  function handleSave() {
    if (savedRef.current) return;
    savedRef.current = true;
    completeSession({
      sessionId: session.id,
      pageStart: s,
      pageEnd: e,
      actualPages: editing ? pages : proposedPages,
    });
    onSaved();
  }

  return (
    <div className="fixed inset-0 z-20 flex items-end justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-6">
        <h2 className="text-center text-lg font-semibold text-emerald-dark">
          Selesaikan Sesi?
        </h2>

        <div className="mt-4 space-y-3 text-center">
          <div>
            <p className="text-sm text-zinc-500">Halaman dibaca</p>
            {editing ? (
              <div className="mt-1 flex items-center justify-center gap-2">
                <input
                  type="number"
                  value={s}
                  onChange={(ev) => setS(Number(ev.target.value))}
                  className="w-20 rounded-xl border border-zinc-200 px-2 py-1 text-center"
                />
                <span>—</span>
                <input
                  type="number"
                  value={e}
                  onChange={(ev) => setE(Number(ev.target.value))}
                  className="w-20 rounded-xl border border-zinc-200 px-2 py-1 text-center"
                />
              </div>
            ) : (
              <p className="text-xl font-semibold">
                {startPage} — {endPage}
              </p>
            )}
          </div>
          <div>
            <p className="text-sm text-zinc-500">Total</p>
            <p className="text-xl font-semibold">
              {editing ? pages : proposedPages} halaman
            </p>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="flex-1 rounded-2xl bg-zinc-100 py-3 font-medium text-zinc-600"
            >
              Koreksi
            </button>
          )}
          <button
            onClick={handleSave}
            className="flex-1 rounded-2xl bg-emerald-brand py-3 font-medium text-white"
          >
            Simpan Sesi
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-3 w-full text-center text-sm text-zinc-400"
        >
          Batal
        </button>
      </div>
    </div>
  );
}
