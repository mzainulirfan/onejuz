"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createPasscode,
  hasPasscode,
  setUnlocked,
  verifyPasscode,
} from "@/lib/auth";

type Mode = "loading" | "create" | "unlock";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("loading");
  const [passcode, setPasscode] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setMode(hasPasscode() ? "unlock" : "create");
  }, []);

  function finish() {
    setUnlocked(true);
    router.replace("/dashboard");
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (passcode.length < 4) {
      setError("Passcode minimal 4 digit.");
      return;
    }
    if (passcode !== confirm) {
      setError("Konfirmasi passcode tidak cocok.");
      return;
    }
    setBusy(true);
    await createPasscode(passcode);
    setBusy(false);
    finish();
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const ok = await verifyPasscode(passcode);
    setBusy(false);
    if (!ok) {
      setError("Passcode salah.");
      setPasscode("");
      return;
    }
    finish();
  }

  if (mode === "loading") {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }

  const isCreate = mode === "create";

  return (
    <main className="flex flex-1 flex-col justify-center px-6 py-10">
      <div className="mb-8 text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-emerald-brand">
          1 Hari 1 Juz
        </p>
        <h1 className="mt-1 text-2xl font-semibold text-emerald-dark">
          {isCreate ? "Buat Passcode" : "Masukkan Passcode"}
        </h1>
        <p className="mt-2 text-sm text-zinc-600">
          {isCreate
            ? "Buat passcode untuk mengunci aplikasi di perangkat ini."
            : "Buka kunci aplikasi untuk melanjutkan."}
        </p>
      </div>

      <form
        onSubmit={isCreate ? handleCreate : handleUnlock}
        className="flex flex-col gap-4"
      >
        <input
          type="password"
          inputMode="numeric"
          autoFocus
          value={passcode}
          onChange={(e) => setPasscode(e.target.value)}
          placeholder="Passcode"
          className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-lg tracking-widest outline-none focus:border-emerald-brand"
        />
        {isCreate && (
          <input
            type="password"
            inputMode="numeric"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Konfirmasi passcode"
            className="rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-center text-lg tracking-widest outline-none focus:border-emerald-brand"
          />
        )}
        {error && <p className="text-center text-sm text-red-500">{error}</p>}
        <button
          type="submit"
          disabled={busy}
          className="rounded-2xl bg-emerald-brand px-5 py-3 font-medium text-white transition-colors hover:bg-emerald-dark disabled:opacity-60"
        >
          {isCreate ? "Simpan & Masuk" : "Buka Kunci"}
        </button>
      </form>

      <p className="mt-6 text-center text-xs text-zinc-400">
        Passcode disimpan lokal sebagai hash. Ini penghalang ringan, bukan
        keamanan penuh.
      </p>
    </main>
  );
}
