import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { getEventDetail } from "@/services/event";
import { requireMember } from "@/services/memberAuth";
import RegistrationForm from "./RegistrationForm";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: `${t.eventRegistration.pageTitle} - KOLEKSI`, robots: { index: false } };
}

/** Pendaftaran kegiatan: member mendaftarkan dirinya & keluarga, lalu membayar dengan QRIS. */
export default async function DaftarKegiatanPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const locale = await getLocale();
  const [event, t] = await Promise.all([getEventDetail(slug, locale), getDictionary(locale)]);
  if (!event?.registration) notFound();

  const member = await requireMember(`/kegiatan/${slug}/daftar`);
  const m = t.eventRegistration;

  return (
    <AuthShell title={m.pageTitle} backHref={`/kegiatan/${slug}`} backLabel={t.common.back}>
      <p className="text-xl leading-7 font-bold text-koleksi-navy-dark dark:text-ink-dark">{event.title}</p>
      <p className="mt-1 text-sm text-koleksi-navy-dark/70 dark:text-ink-dark/60">
        {event.date} · {event.location}
      </p>

      {event.registration.state === "open" ? (
        <RegistrationForm
          slug={slug}
          title={event.title}
          settings={event.registration}
          defaultName={member.nama_lengkap}
          defaultPhone={member.no_hp ?? ""}
        />
      ) : (
        <p role="status" className="mt-8 text-base text-koleksi-navy-dark dark:text-ink-dark">
          {event.registration.state === "full" ? m.full : m.closed}
        </p>
      )}
    </AuthShell>
  );
}
