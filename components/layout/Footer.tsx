"use client";

import Image from "next/image";
import Link from "@/components/i18n/Link";
import { useI18n } from "@/components/i18n/I18nProvider";
import { Mail, MapPin, Phone } from "lucide-react";
import { RiWhatsappLine } from "react-icons/ri";
import { useSiteContact } from "@/components/providers/SiteContactProvider";
import SocialLinks from "./SocialLinks";

/** Alamat, e-mail, nomor HP & sosial media dari CMS (Kontak & Sosial Media). */
export default function Footer() {
  const { t } = useI18n();
  const contact = useSiteContact();

  return (
    <footer className="bg-[#072B15] text-white/70">
      <div className="mx-auto max-w-[1400px] px-6 grid grid-cols-1 gap-10 py-14 sm:grid-cols-3">
        {/* Brand */}
        <div>
          <Image
            src="/images/logo-koleksi.svg"
            alt="Koleksi"
            width={233}
            height={100}
          />
          <p className="mt-6 text-xs text-white/40">{t.footer.memberOf}</p>
          <div className="mt-3 flex items-center gap-6">
            <Image
              src="/images/logo-imi-dki.png"
              alt="IMI DKI Jakarta"
              width={47}
              height={64}
            />
            <Image
              src="/images/logo-geva.png"
              alt="GEVA - Global EV Alliance"
              width={97}
              height={40}
            />
          </div>
        </div>

        {/* Secretariat */}
        <div>
          <h3 className="mb-4 text-base font-semibold text-white">
            {t.footer.secretariat}
          </h3>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2">
              <MapPin
                size={18}
                className="mt-0.5 shrink-0 text-koleksi-green"
              />
              <span>{contact.address}</span>
            </li>
            {contact.email && (
              <li className="flex items-center gap-2">
                <Mail size={18} className="shrink-0 text-koleksi-green" />
                <a href={`mailto:${contact.email}`} className="break-all hover:text-white">
                  {contact.email}
                </a>
              </li>
            )}
            {contact.phones.map((phone) => (
              <li key={phone.tel} className="flex items-center gap-2">
                <Phone size={18} className="shrink-0 text-koleksi-green" />
                <a href={phone.tel} className="hover:text-white">
                  {phone.label ? `${phone.label}: ` : ""}
                  {phone.number}
                </a>
                {phone.whatsapp_url && (
                  <a
                    href={phone.whatsapp_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`WhatsApp ${phone.number}`}
                    title="WhatsApp"
                    className="text-koleksi-green transition hover:text-white"
                  >
                    <RiWhatsappLine size={18} />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>

        {/* Social */}
        <div>
          <h3 className="mb-4 text-base font-semibold text-white">
            {t.footer.followUs}
          </h3>
          <SocialLinks
            className="flex gap-3"
            size={18}
            linkClassName="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 transition hover:border-koleksi-green hover:text-koleksi-green"
          />
        </div>
      </div>

      <div className="mx-auto max-w-[1400px] px-6 pb-10 text-xs text-white/40">
        <div className="flex gap-4">
          <Link
            href="/syarat-ketentuan"
            className="text-white underline hover:text-white/70"
          >
            {t.footer.terms}
          </Link>
          <Link
            href="/kebijakan-privasi"
            className="text-white underline hover:text-white/70"
          >
            {t.footer.privacy}
          </Link>
        </div>
        <p className="mt-3">
          &copy; {new Date().getFullYear()} {t.footer.copyright}
        </p>
      </div>
    </footer>
  );
}
