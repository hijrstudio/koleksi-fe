import type { Metadata } from "next";
import LegalPageView from "@/components/legal/LegalPageView";
import { getDictionary } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.footer.privacy, description: t.legal.privacyDescription };
}

export default async function KebijakanPrivasiPage() {
  const t = await getDictionary();
  return <LegalPageView slug="kebijakan-privasi" title={t.footer.privacy} />;
}
