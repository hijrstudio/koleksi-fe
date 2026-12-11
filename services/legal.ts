import "server-only";

import { apiFetch } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { Locale, NullableLocalizedText } from "@/types";

export type LegalSlug = "syarat-ketentuan" | "kebijakan-privasi";

interface LegalPageResponse {
  slug: LegalSlug;
  title: Record<Locale, string>;
  content: NullableLocalizedText;
  updated_at: string | null;
}

export interface LegalPageData {
  /** HTML sudah disanitasi backend; null = belum diisi di CMS. */
  html: string | null;
  updatedAt: string | null;
}

const EMPTY: LegalPageData = { html: null, updatedAt: null };

/**
 * Isi halaman Syarat & Ketentuan / Kebijakan Privasi (diedit di CMS). Versi English kosong → teks Indonesia.
 * Data belum ada / backend tidak bisa dihubungi → halaman tetap tampil dengan keterangan "sedang disiapkan",
 * bukan halaman error (halaman ini ditautkan dari footer setiap halaman).
 */
export async function getLegalPage(slug: LegalSlug, locale: Locale): Promise<LegalPageData> {
  try {
    const { data } = await apiFetch<{ data: LegalPageResponse }>(API_ENDPOINTS.legalPage(slug), {
      revalidate: 300,
      tags: [`legal-${slug}`],
    });

    return {
      html: data?.content?.[locale] || data?.content?.id || null,
      updatedAt: data?.updated_at ?? null,
    };
  } catch (error) {
    console.error(`[legal] gagal memuat ${slug}:`, error);
    return EMPTY;
  }
}
