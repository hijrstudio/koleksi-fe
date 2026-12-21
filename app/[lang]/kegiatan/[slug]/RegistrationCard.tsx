import Link from "@/components/i18n/Link";
import { formatPlainDate } from "@/lib/formatDate";
import formatRupiah from "@/lib/formatRupiah";
import { format } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import type { EventRegistrationSettings, Locale } from "@/types";

/** Harga per orang, batas pendaftaran, sisa kuota & tombol Daftar di detail kegiatan. */
export default function RegistrationCard({
  slug,
  settings,
  t,
  locale,
}: {
  slug: string;
  settings: EventRegistrationSettings;
  t: Dictionary;
  locale: Locale;
}) {
  const m = t.eventRegistration;
  const price = (amount: number) => (amount > 0 ? formatRupiah(amount) : m.free);
  const rows = [
    { label: settings.price_by_age ? m.adult : m.perPerson, value: price(settings.price_adult) },
    // Kisaran usia kosong (mis. batas anak = batas balita) → barisnya tidak ditampilkan
    settings.price_by_age && settings.child_max_age > settings.toddler_max_age && {
      label: format(m.childUnder, { age: settings.child_max_age }),
      value: price(settings.price_child),
    },
    settings.price_by_age && settings.toddler_max_age > 0 && { label: format(m.toddlerUnder, { age: settings.toddler_max_age }), value: m.free },
  ].filter((row) => row !== false);

  return (
    <div className="rounded-[10px] border border-koleksi-green/40 bg-koleksi-green/5 p-5">
      <h2 className="text-xl leading-6 font-bold text-koleksi-navy-dark dark:text-ink-dark">{m.priceTitle}</h2>
      <dl className="mt-4 space-y-2 text-sm text-koleksi-navy-dark dark:text-ink-dark">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-3">
            <dt className="text-koleksi-navy-dark/70 dark:text-ink-dark/60">{row.label}</dt>
            <dd className="font-bold">{row.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-xs leading-5 text-koleksi-navy-dark/70 dark:text-ink-dark/60">
        {format(m.closesAt, { date: formatPlainDate(settings.closes_at, locale) })}
        {settings.seats_left !== null && settings.state === "open" && (
          <>
            <br />
            {format(m.seatsLeft, { count: settings.seats_left })}
          </>
        )}
      </p>

      {settings.state === "open" ? (
        <Link
          href={`/kegiatan/${slug}/daftar`}
          className="mt-5 flex h-11 items-center justify-center rounded-full bg-koleksi-navy-dark px-6 text-sm font-bold text-white transition hover:bg-koleksi-navy focus-visible:ring-2 focus-visible:ring-koleksi-green focus-visible:ring-offset-2 focus-visible:outline-none dark:bg-koleksi-green dark:hover:bg-koleksi-green-dark"
        >
          {m.register}
        </Link>
      ) : (
        <p className="mt-5 rounded-full bg-koleksi-navy-dark/10 px-6 py-3 text-center text-sm font-bold text-koleksi-navy-dark/70 dark:bg-white/10 dark:text-ink-dark/70">
          {settings.state === "full" ? m.full : m.closed}
        </p>
      )}
    </div>
  );
}
