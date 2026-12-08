import "server-only";

import { apiFetch, apiFetchRaw } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { Locale, PlaybookListResponse, PlaybookPage, PlaybookQuery } from "@/types";

/** List Web Playbook published (9 per halaman) dengan pencarian judul. */
export async function getPlaybooks(query: PlaybookQuery = {}, locale: Locale = "id"): Promise<PlaybookPage> {
  const res = await apiFetch<PlaybookListResponse>(API_ENDPOINTS.playbooks, {
    query: {
      search: query.search?.trim() || undefined,
      page: query.page ?? 1,
    },
    revalidate: 60,
    tags: ["playbooks"],
  });

  return {
    items: res.data.map((item) => ({
      id: item.id,
      title: item.title[locale] || item.title.id,
      // Cover sesuai bahasa halaman (versi EN kosong → cover ID dari backend)
      cover: item.covers?.[locale] ?? item.cover,
    })),
    page: res.meta.current_page,
    totalPages: Math.max(1, res.meta.last_page),
  };
}

/** Isi PDF untuk dibaca (siapa saja), versi bahasa `lang` (EN tidak ada → PDF ID). Response mentah untuk di-stream ulang. */
export function fetchPlaybookPdf(id: number, lang: Locale = "id"): Promise<Response> {
  return apiFetchRaw(`${API_ENDPOINTS.playbookFile(id)}?lang=${lang}`);
}

/** Unduh PDF atas nama member yang login (backend menolak token selain token member). */
export function downloadPlaybookPdf(id: number, memberToken: string, lang: Locale = "id"): Promise<Response> {
  return apiFetchRaw(`${API_ENDPOINTS.memberPlaybookDownload(id)}?lang=${lang}`, { bearer: memberToken });
}

/** ?lang= dari browser → "id" | "en" (nilai lain diabaikan). */
export function playbookLang(value: string | null): Locale {
  return value === "en" ? "en" : "id";
}
