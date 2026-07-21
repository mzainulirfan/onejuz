"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { LAST_QURAN_PAGE, type AppSettings } from "@/lib/domain";
import { getOrInitSettings, updateSettings } from "@/lib/sessions";
import { exportAll, importAll, storage } from "@/lib/storage";
import { createPasscode, setUnlocked } from "@/lib/auth";

export default function SettingsPage() {
  const router = useRouter();
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  // Form passcode baru
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");

  useEffect(() => {
    setSettings(getOrInitSettings());
  }, []);

  function flash(text: string) {
    setMessage(text);
    setTimeout(() => setMessage(null), 3000);
  }

  function patch(next: Partial<AppSettings>) {
    const updated = updateSettings(next);
    setSettings(updated);
  }

  function handleExport() {
    const bundle = exportAll();
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `1juz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    flash("Data berhasil diekspor.");
  }

  async function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importAll(JSON.parse(text));
      if (result.ok) {
        setSettings(getOrInitSettings());
        flash("Data berhasil diimpor.");
      } else {
        flash(result.error);
      }
    } catch {
      flash("File tidak dapat dibaca.");
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  async function handleChangePasscode() {
    if (newPass.length < 4) {
      flash("Passcode minimal 4 digit.");
      return;
    }
    if (newPass !== confirmPass) {
      flash("Konfirmasi passcode tidak cocok.");
      return;
    }
    await createPasscode(newPass);
    setNewPass("");
    setConfirmPass("");
    flash("Passcode berhasil diubah.");
  }

  function handleReset() {
    const ok = window.confirm(
      "Hapus SEMUA data lokal (sesi, setelan, khatam, passcode)? Tindakan ini tidak bisa dibatalkan.",
    );
    if (!ok) return;
    storage.clearAll();
    setUnlocked(false);
    router.replace("/login");
  }

  if (!settings) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }

  return (
    <main className="flex flex-col gap-5 px-5 py-6">
      <h1 className="text-2xl font-semibold text-emerald-dark">Setelan</h1>

      {message && (
        <p className="rounded-2xl bg-emerald-soft px-4 py-2 text-sm text-emerald-dark">
          {message}
        </p>
      )}

      <section className="flex flex-col gap-4 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-zinc-800">Membaca</h2>

        <label className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">Target halaman per sesi</span>
          <input
            type="number"
            min={1}
            value={settings.pages_per_slot}
            onChange={(e) =>
              patch({ pages_per_slot: Math.max(1, Number(e.target.value)) })
            }
            className="w-20 rounded-xl border border-zinc-200 px-3 py-1.5 text-center"
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">Halaman berikutnya</span>
          <input
            type="number"
            min={1}
            max={LAST_QURAN_PAGE}
            value={settings.next_page}
            onChange={(e) => {
              const v = Math.min(
                LAST_QURAN_PAGE,
                Math.max(1, Number(e.target.value)),
              );
              patch({ next_page: v });
            }}
            className="w-20 rounded-xl border border-zinc-200 px-3 py-1.5 text-center"
          />
        </label>

        <label className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">Timezone</span>
          <input
            type="text"
            value={settings.timezone}
            onChange={(e) => patch({ timezone: e.target.value })}
            className="w-40 rounded-xl border border-zinc-200 px-3 py-1.5 text-right"
          />
        </label>

        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">Mushaf</span>
          <span className="text-zinc-400">Madinah · {LAST_QURAN_PAGE} hal</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-zinc-600">Sumber Quran</span>
          <span className="text-zinc-400">{settings.quran_source}</span>
        </div>
      </section>

      <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-zinc-800">Ubah Passcode</h2>
        <input
          type="password"
          inputMode="numeric"
          value={newPass}
          onChange={(e) => setNewPass(e.target.value)}
          placeholder="Passcode baru"
          className="rounded-xl border border-zinc-200 px-3 py-2 text-center tracking-widest"
        />
        <input
          type="password"
          inputMode="numeric"
          value={confirmPass}
          onChange={(e) => setConfirmPass(e.target.value)}
          placeholder="Konfirmasi passcode"
          className="rounded-xl border border-zinc-200 px-3 py-2 text-center tracking-widest"
        />
        <button
          onClick={handleChangePasscode}
          className="rounded-2xl bg-emerald-brand py-2.5 font-medium text-white"
        >
          Simpan Passcode
        </button>
      </section>

      <section className="flex flex-col gap-3 rounded-3xl bg-white p-5 shadow-sm">
        <h2 className="font-semibold text-zinc-800">Cadangan Data</h2>
        <p className="text-sm text-zinc-500">
          Export/import seluruh data lokal sebagai satu file JSON.
        </p>
        <button
          onClick={handleExport}
          className="rounded-2xl bg-emerald-soft py-2.5 font-medium text-emerald-dark"
        >
          Export ke JSON
        </button>
        <button
          onClick={() => fileRef.current?.click()}
          className="rounded-2xl bg-zinc-100 py-2.5 font-medium text-zinc-700"
        >
          Import dari JSON
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          onChange={handleImportFile}
          className="hidden"
        />
      </section>

      <section className="flex flex-col gap-3 rounded-3xl border border-red-100 bg-red-50 p-5">
        <h2 className="font-semibold text-red-700">Zona Bahaya</h2>
        <p className="text-sm text-red-600">
          Menghapus seluruh data lokal di perangkat ini.
        </p>
        <button
          onClick={handleReset}
          className="rounded-2xl bg-red-500 py-2.5 font-medium text-white"
        >
          Reset Semua Data
        </button>
      </section>
    </main>
  );
}
