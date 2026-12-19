import "server-only";

import { apiFetch } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import { instagramPosts as FALLBACK_POSTS } from "@/data/mockData";
import type { SocialPost } from "@/types";

interface InstagramPostResponse {
  id: string;
  image: string;
  caption: string | null;
  href: string;
  type: string;
  posted_at: string | null;
}

/** Alt gambar: baris pertama caption tanpa hashtag, maks 125 karakter. */
function altText(caption: string | null): string | undefined {
  const line = (caption ?? "").split("\n")[0].replace(/#\S+/g, "").replace(/\s+/g, " ").trim();
  if (!line) return undefined;
  return line.length > 125 ? `${line.slice(0, 122)}...` : line;
}

/**
 * Postingan Instagram terbaru untuk beranda (disinkron backend tiap jam, gambar disalin ke server kita).
 * Di-cache 5 menit. Belum terhubung / kosong / backend tidak bisa dihubungi → gambar bawaan, jadi section tidak kosong.
 */
export async function getInstagramPosts(): Promise<SocialPost[]> {
  try {
    const { data } = await apiFetch<{ data: InstagramPostResponse[] }>(API_ENDPOINTS.instagramPosts, {
      revalidate: 300,
      tags: ["instagram-posts"],
    });
    const posts = data
      .filter((p) => p.image && /^https:\/\/(www\.)?instagram\.com\//.test(p.href))
      .map((p) => ({
        id: p.id,
        image: p.image,
        caption: altText(p.caption),
        href: p.href,
        isVideo: p.type === "VIDEO",
      }));

    return posts.length > 0 ? posts : FALLBACK_POSTS;
  } catch {
    return FALLBACK_POSTS;
  }
}
