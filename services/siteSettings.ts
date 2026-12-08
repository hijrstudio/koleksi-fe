import "server-only";

import { apiFetch } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { SiteContact } from "@/types";

/**
 * Kontak & sosial media untuk footer (diedit di CMS → Kontak & Sosial Media). Di-cache 5 menit, jadi halaman tetap
 * statis / ISR. Backend tidak bisa dihubungi → data cadangan (isi footer sebelum bisa diedit): footer tidak pernah kosong.
 */
export const FALLBACK_CONTACT: SiteContact = {
  address: "Jalan Cipinang Jaya No. 89, RT.007 RW.03 Kel. Cipinang Muara, Kec. Jatinegara, Jakarta Timur",
  email: "halo@koleksi.club",
  phones: [
    { number: "0818 700 111", label: null, whatsapp: false, tel: "tel:+62818700111", whatsapp_url: null },
    { number: "0813 1000 2000", label: null, whatsapp: false, tel: "tel:+6281310002000", whatsapp_url: null },
  ],
  socials: { instagram: "https://www.instagram.com/koleksi.evclub" },
};

/** Hanya link http(s) yang dipakai (data dari backend sudah divalidasi; ini lapisan kedua). */
function safeUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : null;
  } catch {
    return null;
  }
}

export async function getSiteContact(): Promise<SiteContact> {
  try {
    const { data } = await apiFetch<{ data: { contact: SiteContact } }>(API_ENDPOINTS.siteSettings, {
      revalidate: 300,
      tags: ["site-settings"],
    });
    const c = data.contact;

    return {
      address: c.address,
      email: c.email,
      phones: c.phones.map((p) => ({
        ...p,
        tel: p.tel.startsWith("tel:") ? p.tel : `tel:${p.number.replace(/[^\d+]/g, "")}`,
        whatsapp_url: safeUrl(p.whatsapp_url),
      })),
      socials: Object.fromEntries(
        Object.entries(c.socials ?? {})
          .map(([k, v]) => [k, safeUrl(v)])
          .filter(([, v]) => v),
      ),
    };
  } catch (error) {
    console.error("[getSiteContact]", error);
    return FALLBACK_CONTACT;
  }
}
