"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isUnlocked } from "@/lib/auth";

// Guard client-side untuk route terproteksi. Selama app tanpa backend,
// proteksi ini hanya UX, bukan keamanan sungguhan.
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!isUnlocked()) {
      router.replace("/login");
      return;
    }
    setReady(true);
  }, [router]);

  if (!ready) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <p className="text-sm text-zinc-500">Memuat...</p>
      </div>
    );
  }
  return <>{children}</>;
}
