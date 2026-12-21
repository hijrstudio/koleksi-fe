import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import Link from "@/components/i18n/Link";
import { ApiError } from "@/lib/api/client";
import { getSessionToken } from "@/lib/auth/session";
import { expiredPath } from "@/lib/auth/validation";
import clsx from "@/lib/clsx";
import formatRupiah from "@/lib/formatRupiah";
import { format } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { formatDateRange } from "@/services/event";
import { getEventRegistrations } from "@/services/eventRegistration";
import type { EventRegistration } from "@/types";
import PayEventButton from "./PayEventButton";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: `${t.eventRegistration.myEvents} - KOLEKSI`, robots: { index: false } };
}

function badge(item: EventRegistration, m: Dictionary["eventRegistration"]): { label: string; className: string } {
  if (item.status === "confirmed") return { label: m.status.confirmed, className: "bg-koleksi-green text-white" };
  if (item.status === "cancelled") return { label: m.status.cancelled, className: "bg-red-600 text-white" };
  return item.can_pay
    ? { label: m.status.pending, className: "bg-koleksi-orange text-white" }
    : { label: m.status.expired, className: "bg-koleksi-navy-dark/15 text-koleksi-navy-dark dark:bg-white/15 dark:text-ink-dark" };
}

/** Kegiatan yang didaftar member: status, peserta, dan lanjutan pembayaran. */
export default async function KegiatanSayaPage() {
  const locale = await getLocale();
  const expired = expiredPath("/dasbor/kegiatan", locale);
  const token = await getSessionToken();
  if (!token) redirect(expired);

  const [items, t] = await Promise.all([
    getEventRegistrations(token).catch((error: unknown) => {
      if (error instanceof ApiError && error.status === 401) redirect(expired);
      throw error;
    }),
    getDictionary(locale),
  ]);
  const m = t.eventRegistration;
  // Kegiatan satu harga ("general") tidak punya kategori usia
  const category: Record<string, string> = { adult: m.adult, child: m.child, toddler: m.toddler };
  const details = (p: EventRegistration["participants"][number]) => {
    const parts = [category[p.category], p.age !== null && format(m.years, { age: p.age }), p.shirt_size].filter(Boolean);
    return parts.length > 0 ? `(${parts.join(", ")})` : "";
  };

  return (
    <AuthShell title={m.myEvents} backHref="/dasbor" backLabel={t.common.back}>
      {items.length === 0 ? (
        <p className="text-base text-koleksi-navy-dark/70 dark:text-ink-dark/60">
          {m.empty}{" "}
          <Link href="/kegiatan" className="font-bold text-koleksi-green underline underline-offset-2">
            {m.browse}
          </Link>
        </p>
      ) : (
        <ul className="space-y-6">
          {items.map((item) => {
            const title = item.event.title[locale] || item.event.title.id;
            const status = badge(item, m);
            return (
              <li key={item.code} className="rounded-xl border border-border-light p-5 text-koleksi-navy-dark dark:border-border-dark dark:text-ink-dark">
                <span className={clsx("inline-flex rounded-full px-3 py-1 text-xs font-semibold", status.className)}>
                  {status.label}
                </span>
                <Link href={`/kegiatan/${item.event.slug}`} className="mt-3 block text-lg leading-6 font-bold transition hover:text-koleksi-green">
                  {title}
                </Link>
                <p className="mt-1 text-sm text-koleksi-navy-dark/70 dark:text-ink-dark/60">
                  {formatDateRange(item.event.start_date, item.event.end_date, locale)} · {item.event.location}
                </p>

                <ul className="mt-4 space-y-1 text-sm">
                  {item.participants.map((p, i) => (
                    <li key={i} className="flex justify-between gap-3">
                      <span>
                        {p.name}{" "}
                        <span className="text-koleksi-navy-dark/60 dark:text-ink-dark/60">
                          {details(p)}
                        </span>
                      </span>
                      <span className="shrink-0">{p.price > 0 ? formatRupiah(p.price) : m.free}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 flex justify-between gap-3 border-t border-border-light pt-3 text-sm font-bold dark:border-border-dark">
                  <span>{format(m.totalFor, { count: item.persons })}</span>
                  <span>{item.total > 0 ? formatRupiah(item.total) : m.free}</span>
                </p>
                <p className="mt-2 text-xs text-koleksi-navy-dark/60 dark:text-ink-dark/60">
                  {m.codeLabel}: <span className="font-mono">{item.code}</span>
                </p>

                {item.status === "cancelled" && item.cancel_reason && (
                  <p className="mt-3 text-sm">{format(m.cancelReason, { reason: item.cancel_reason })}</p>
                )}
                {item.needs_refund && <p className="mt-1 text-sm">{m.refundPending}</p>}
                {item.refunded_at && <p className="mt-1 text-sm">{m.refundDone}</p>}
                {item.can_pay && (
                  <PayEventButton code={item.code} title={title} persons={item.persons} total={item.total} />
                )}
              </li>
            );
          })}
        </ul>
      )}
    </AuthShell>
  );
}
