"use client";

import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import SocialLinks from "./SocialLinks";

export default function ContentFooter() {
  const { t } = useI18n();

  return (
    <footer className="mt-16 lg:mt-30">
      <h3 className="text-xl leading-6 font-bold text-koleksi-navy-dark dark:text-ink-dark">
        {t.footer.followUsShort}
      </h3>
      {/* Sosial media dari CMS (sama dengan footer utama) */}
      <SocialLinks
        className="mt-5 flex gap-5"
        size={32}
        linkClassName="text-koleksi-navy-dark/40 transition hover:text-koleksi-green dark:text-ink-dark/40"
      />

      <div className="mt-16 flex gap-4 text-xs font-bold text-koleksi-navy-dark dark:text-ink-dark">
        <Link href="/syarat-ketentuan" className="underline">
          {t.footer.terms}
        </Link>
        <Link href="/kebijakan-privasi" className="underline">
          {t.footer.privacy}
        </Link>
      </div>
      <p className="mt-2 text-xs text-koleksi-navy-dark/50 dark:text-ink-dark/50">
        &copy; {new Date().getFullYear()} {t.footer.copyright}
      </p>
    </footer>
  );
}
