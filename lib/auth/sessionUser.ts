"use client";

import type { HeaderUser } from "@/components/layout/Header";

/**
 * Status login di halaman publik (statis / ISR, server tidak membaca cookie): ditanyakan ke /api/auth/me dari
 * browser. Komponen yang bertanya bersamaan (Header + hero beranda) berbagi SATU permintaan yang sedang berjalan.
 * Hasilnya tidak disimpan: setelah login / logout lalu pindah halaman, status dicek ulang. Gagal → dianggap tamu.
 */
let inFlight: Promise<HeaderUser | null> | null = null;

export function fetchSessionUser(): Promise<HeaderUser | null> {
  inFlight ??= fetch("/api/auth/me", { cache: "no-store" })
    .then((res) => (res.ok ? res.json() : { user: null }))
    .then((data: { user: HeaderUser | null }) => data.user ?? null)
    .catch(() => null)
    .finally(() => {
      inFlight = null;
    });

  return inFlight;
}
