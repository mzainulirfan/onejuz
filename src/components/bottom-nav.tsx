"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/dashboard", label: "Beranda", icon: "🏠" },
  { href: "/history", label: "Riwayat", icon: "📅" },
  { href: "/reader", label: "Quran", icon: "📖" },
  { href: "/stats", label: "Statistik", icon: "📊" },
  { href: "/settings", label: "Setelan", icon: "⚙️" },
];

export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 z-10 border-t border-zinc-100 bg-white/90 backdrop-blur">
      <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 py-2">
        {ITEMS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                className={`flex flex-col items-center gap-0.5 rounded-xl py-1 text-xs transition-colors ${
                  active ? "text-emerald-brand" : "text-zinc-400"
                }`}
              >
                <span className="text-lg leading-none">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
