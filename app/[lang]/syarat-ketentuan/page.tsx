import type { Metadata } from "next";
import LegalPageView from "@/components/legal/LegalPageView";
import { getDictionary } from "@/lib/i18n/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getDictionary();
  return { title: t.footer.terms, description: t.legal.termsDescription };
}

export default async function SyaratKetentuanPage() {
  const t = await getDictionary();
  return <LegalPageView slug="syarat-ketentuan" title={t.footer.terms} />;
}
