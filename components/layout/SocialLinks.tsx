"use client";

import type { ComponentType } from "react";
import { RiInstagramFill, RiLinkedinFill, RiYoutubeFill } from "react-icons/ri";
import TikTokIcon from "@/components/ui/TikTokIcon";
import { useSiteContact } from "@/components/providers/SiteContactProvider";
import type { SocialPlatform } from "@/types";

const PLATFORMS: { key: SocialPlatform; label: string; icon: ComponentType<{ size?: number }> }[] = [
  { key: "instagram", label: "Instagram", icon: RiInstagramFill },
  { key: "linkedin", label: "LinkedIn", icon: RiLinkedinFill },
  { key: "tiktok", label: "TikTok", icon: TikTokIcon },
  { key: "youtube", label: "YouTube", icon: RiYoutubeFill },
];

/** Ikon sosial media dari CMS; platform yang kosong tidak ditampilkan. Gaya diatur pemanggil (footer utama / sidebar). */
export default function SocialLinks({ className, linkClassName, size }: { className?: string; linkClassName: string; size: number }) {
  const { socials } = useSiteContact();
  const links = PLATFORMS.filter((p) => socials[p.key]);
  if (links.length === 0) return null;

  return (
    <div className={className}>
      {links.map(({ key, label, icon: Icon }) => (
        <a key={key} href={socials[key]} target="_blank" rel="noopener noreferrer" aria-label={label} className={linkClassName}>
          <Icon size={size} />
        </a>
      ))}
    </div>
  );
}
