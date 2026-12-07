import { localizedRedirect } from "@/lib/i18n/server";

/**
 * /daftar-ulang — tujuan tombol "Daftar Ulang" di e-mail pengingat & notifikasi keanggotaan (backend
 * config membership.renewal_url) serta link di Tentang Kami. Daftar ulang = bayar iuran di Dasbor; tamu
 * diarahkan ke halaman masuk lalu kembali ke Dasbor (proxy.ts).
 */
export default async function DaftarUlangPage() {
  await localizedRedirect("/dasbor");
}
