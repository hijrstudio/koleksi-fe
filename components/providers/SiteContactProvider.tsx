"use client";

import { createContext, useContext, type ReactNode } from "react";
import type { SiteContact } from "@/types";

const SiteContactContext = createContext<SiteContact | null>(null);

/** Kontak & sosial media dari CMS, diambil sekali di layout utama lalu dipakai Footer & ContentFooter. */
export default function SiteContactProvider({ contact, children }: { contact: SiteContact; children: ReactNode }) {
  return <SiteContactContext.Provider value={contact}>{children}</SiteContactContext.Provider>;
}

export function useSiteContact(): SiteContact {
  const contact = useContext(SiteContactContext);
  if (!contact) throw new Error("useSiteContact harus dipakai di dalam SiteContactProvider");
  return contact;
}
