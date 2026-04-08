"use client";

import { useState, useEffect } from "react";
import Link from "next/link";

function formatTime(date: Date): string {
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export default function Header() {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    // Set initial time immediately to avoid hydration flash
    setTime(formatTime(new Date()));

    const id = setInterval(() => {
      setTime(formatTime(new Date()));
    }, 1000);

    return () => clearInterval(id);
  }, []);

  return (
    <header className="flex h-14 items-center justify-between bg-[#1e293b] px-4 shadow-lg">
      {/* Left: Store name */}
      <Link href="/" className="text-lg font-bold text-white">
        コンビニPOS
      </Link>

      {/* Center: Clock */}
      <span className="font-mono text-lg tabular-nums text-slate-300">
        {time}
      </span>

      {/* Right: History link */}
      <Link
        href="/history"
        className="rounded-lg bg-[#0f172a] px-4 py-2 text-sm font-semibold text-slate-300 transition-colors hover:bg-slate-700 active:scale-95"
      >
        売上履歴
      </Link>
    </header>
  );
}
