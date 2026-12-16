"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/i18n/Link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination, Navigation, Autoplay } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import type { HeroSlide } from "@/types";
import { useI18n } from "@/components/i18n/I18nProvider";
import type { HeaderUser } from "@/components/layout/Header";
import { fetchSessionUser } from "@/lib/auth/sessionUser";
import { format } from "@/lib/i18n/config";
import clsx from "@/lib/clsx";

import "swiper/css";
import "swiper/css/pagination";

export default function HeroSliderClient({ slides }: { slides: HeroSlide[] }) {
  const swiperRef = useRef<SwiperType | null>(null);
  const { t } = useI18n();
  // undefined = sedang dicek, null = tamu (beranda statis: status login ditanyakan dari browser)
  const [session, setSession] = useState<HeaderUser | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    fetchSessionUser().then((user) => {
      if (active) setSession(user);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="relative bg-koleksi-navy-dark">
      <Swiper
        modules={[Pagination, Navigation, Autoplay]}
        pagination={{ clickable: true, el: ".hero-pagination" }}
        autoplay={{ delay: 6000, disableOnInteraction: false }}
        onSwiper={(s) => (swiperRef.current = s)}
        className="w-full"
      >
        {slides.map((slide, index) => (
          <SwiperSlide key={slide.id}>
            {/* Tinggi tetap: 480px HP, 520px tablet, 600px desktop. Gambar/video di-crop (object-cover) dari tengah,
                jadi isi penting banner sebaiknya di bagian tengah. */}
            <div className="relative h-120 w-full md:h-130 lg:h-150">
              {slide.type === "video" ? (
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload={index === 0 ? "auto" : "metadata"}
                  aria-label={slide.title}
                >
                  <source src={slide.src} type={slide.mimeType} />
                </video>
              ) : (
                <Image
                  src={slide.src}
                  alt={slide.title || "Banner"}
                  fill
                  preload={index === 0}
                  className="object-cover"
                  sizes="100vw"
                />
              )}
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Prev/Next arrows: plain icons (no border/circle), vertically centered
          across the full hero height, flush near the viewport edges. */}
      <button
        type="button"
        aria-label={t.home.hero.previous}
        onClick={() => swiperRef.current?.slidePrev()}
        className="absolute inset-y-0 left-2 z-10 flex items-center px-2 text-white/80 transition hover:text-white sm:left-4"
      >
        <ChevronLeft size={28} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        aria-label={t.home.hero.next}
        onClick={() => swiperRef.current?.slideNext()}
        className="absolute inset-y-0 right-2 z-10 flex items-center px-2 text-white/80 transition hover:text-white sm:right-4"
      >
        <ChevronRight size={28} strokeWidth={1.75} />
      </button>

      {/* Ajakan daftar anggota: tetap (tidak ikut bergeser) di atas semua slide. Gradasi gelap di bawah supaya
          terbaca di banner apa pun; pointer-events hanya di kotak CTA, jadi area banner lain tetap bisa di-swipe. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-2/3 bg-linear-to-t from-koleksi-navy-dark/85 via-koleksi-navy-dark/35 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-14 z-10 px-14 sm:bottom-20 sm:px-20 lg:px-24">
        <div
          className="mx-auto flex flex-col items-center gap-5 text-center md:flex-row md:items-end md:justify-between md:text-left"
          style={{ maxWidth: "var(--content-max-w)" }}
        >
          {/* Konten baru tampil (fade) setelah status login diketahui, supaya member tidak sempat melihat
              "Daftar Anggota" lalu berganti; tempatnya sudah disediakan jadi tata letak tidak bergeser. */}
          <div
            className={clsx("text-white transition-opacity duration-300", session === undefined && "opacity-0")}
            aria-hidden={session === undefined}
          >
            <p className="text-xs font-semibold tracking-[0.18em] text-koleksi-green uppercase sm:text-sm">
              {t.home.hero.joinEyebrow}
            </p>
            <p className="mt-2 font-display text-2xl leading-8 font-bold drop-shadow-sm sm:text-4xl sm:leading-11">
              {session ? format(t.home.hero.welcomeBack, { name: session.name }) : t.home.hero.joinTitle}
            </p>
          </div>
          <div
            className={clsx(
              "flex items-center justify-center transition-opacity duration-300",
              session === undefined ? "opacity-0" : "pointer-events-auto",
            )}
          >
            <Link
              href={session ? "/dasbor" : "/daftar"}
              tabIndex={session === undefined ? -1 : undefined}
              aria-hidden={session === undefined}
              className="group inline-flex items-center gap-2 rounded-full bg-koleksi-green px-6 py-2.5 text-base font-bold text-white shadow-lg shadow-koleksi-green/30 transition hover:bg-koleksi-green-dark focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-koleksi-navy-dark focus-visible:outline-none sm:px-8 sm:py-3 sm:text-lg"
            >
              {session ? t.home.hero.dashboardCta : t.home.hero.joinCta}
              <ArrowRight size={20} strokeWidth={2.5} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* Pagination dots: centered, bottom */}
      <div className="pointer-events-none absolute inset-x-0 bottom-6 z-10 flex w-full justify-center sm:bottom-9">
        <div className="hero-pagination pointer-events-auto flex items-center justify-center gap-0" />
      </div>
    </section>
  );
}
