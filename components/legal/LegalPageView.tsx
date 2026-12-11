import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SectionContainer from "@/components/ui/SectionContainer";
import RichText from "@/components/ui/RichText";
import formatDate from "@/lib/formatDate";
import { format } from "@/lib/i18n/config";
import { getDictionary, getLocale } from "@/lib/i18n/server";
import { getLegalPage, type LegalSlug } from "@/services/legal";

/** Halaman legal (Syarat & Ketentuan, Kebijakan Privasi): judul, tanggal pembaruan, isi dari CMS. */
export default async function LegalPageView({ slug, title }: { slug: LegalSlug; title: string }) {
  const locale = await getLocale();
  const [page, t] = await Promise.all([getLegalPage(slug, locale), getDictionary(locale)]);

  return (
    <>
      <Header />
      <main>
        <SectionContainer variant="white">
          <article className="mx-auto max-w-3xl">
            <h1 className="text-3xl leading-10 font-bold text-koleksi-navy-dark sm:text-4xl sm:leading-12 dark:text-white">
              {title}
            </h1>
            {page.updatedAt && (
              <p className="mt-3 text-sm text-koleksi-navy-dark/60 dark:text-ink-dark/60">
                {format(t.legal.lastUpdated, { date: formatDate(page.updatedAt, locale, "long") })}
              </p>
            )}

            {page.html ? (
              <RichText
                as="section"
                html={page.html}
                className="mt-10 space-y-4 text-[15px] leading-[24px] text-koleksi-navy-dark/80 dark:text-ink-dark/70 [&_blockquote]:border-l-4 [&_blockquote]:border-koleksi-green [&_blockquote]:pl-4 [&_h2]:pt-4 [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-koleksi-navy-dark dark:[&_h2]:text-white [&_h3]:pt-2 [&_h3]:text-base [&_h3]:font-bold [&_h3]:text-koleksi-navy-dark dark:[&_h3]:text-white"
              />
            ) : (
              <p className="mt-10 text-base text-koleksi-navy-dark/60 dark:text-ink-dark/60">{t.legal.empty}</p>
            )}
          </article>
        </SectionContainer>
      </main>
      <Footer />
    </>
  );
}
