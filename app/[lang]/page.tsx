import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import HeroSlider from "@/components/home/HeroSlider";
import WelcomeStats from "@/components/home/WelcomeStats";
import PanduanPraktis from "@/components/home/PanduanPraktis";
import BeritaSection from "@/components/home/BeritaSection";
import CTABanner from "@/components/home/CTABanner";
import KegiatanTerbaru from "@/components/home/KegiatanTerbaru";
import PlaybookSection from "@/components/home/PlaybookSection";
import PartnerKami from "@/components/home/PartnerKami";
import SponsorSection from "@/components/home/SponsorSection";
import SocialGrid from "@/components/home/SocialGrid";
import { RevealGroup } from "@/components/ui/Reveal";
import { tiktokPosts } from "@/data/mockData";
import { getSiteContact } from "@/services/siteSettings";
import { getInstagramPosts } from "@/services/instagram";

export default async function Home() {
  // Data kontak di-cache (dipakai juga oleh layout), jadi tidak menambah request
  const [contact, instagramPosts] = await Promise.all([getSiteContact(), getInstagramPosts()]);

  return (
    <>
      <Header />
      <main>
        <HeroSlider />
        <RevealGroup>
          <WelcomeStats />
        </RevealGroup>
        <RevealGroup>
          <PanduanPraktis />
        </RevealGroup>
        <RevealGroup>
          <BeritaSection />
        </RevealGroup>
        <RevealGroup>
          <CTABanner />
        </RevealGroup>
        <RevealGroup>
          <KegiatanTerbaru />
        </RevealGroup>
        {/* <RevealGroup>
          <PlaybookSection />
        </RevealGroup> */}
        <RevealGroup>
          <PartnerKami />
        </RevealGroup>
        <RevealGroup>
          <SponsorSection />
        </RevealGroup>
        <RevealGroup>
          <SocialGrid
            title="Instagram"
            posts={instagramPosts}
            aspect="square"
            viewAllHref={contact.socials.instagram ?? "https://www.instagram.com/koleksi.evclub"}
            topDivider
          />
        </RevealGroup>
        <RevealGroup>
          <SocialGrid
            title="TikTok"
            posts={tiktokPosts}
            aspect="portrait"
            viewAllHref="https://tiktok.com"
          />
        </RevealGroup>
      </main>
      <Footer />
    </>
  );
}
