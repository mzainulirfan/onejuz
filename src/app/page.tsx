"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { isUnlocked } from "@/lib/auth";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.replace(isUnlocked() ? "/dashboard" : "/login");
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center">
      <p className="text-sm text-zinc-500">Memuat...</p>
    </div>
  );
}
