"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import clsx from "@/lib/clsx";
import { useI18n } from "@/components/i18n/I18nProvider";

const EASE_OUT: [number, number, number, number] = [0.16, 1, 0.3, 1];
/** Jarak geser (px) minimal agar swipe dianggap pindah slide. */
const SWIPE_THRESHOLD = 60;

/**
 * Popup gambar infografis. Satu gambar = tampilan biasa; lebih dari satu = slider
 * (tombol panah, titik navigasi, tombol keyboard kiri/kanan, dan swipe di layar sentuh).
 */
export default function InfographicViewer({
  title,
  images,
  onClose,
}: {
  title: string;
  images: string[];
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const isSlider = images.length > 1;

  function go(step: number) {
    if (!isSlider) return;
    setDirection(step);
    setIndex((current) => (current + step + images.length) % images.length);
  }

  function goTo(target: number) {
    setDirection(target > index ? 1 : -1);
    setIndex(target);
  }

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function onDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -SWIPE_THRESHOLD) go(1);
    else if (info.offset.x > SWIPE_THRESHOLD) go(-1);
  }

  const navButton =
    "absolute top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70";

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        transition={{ duration: 0.25, ease: EASE_OUT }}
        className="relative aspect-236/300 h-[85vh] max-w-[90vw] overflow-hidden rounded-2xl bg-black"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label={t.common.close}
          className="absolute right-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white transition hover:bg-black/70"
        >
          <X size={18} />
        </button>

        <AnimatePresence initial={false} custom={direction} mode="popLayout">
          <motion.div
            key={index}
            custom={direction}
            variants={{
              enter: (dir: number) => ({ x: dir >= 0 ? "100%" : "-100%", opacity: 0 }),
              center: { x: 0, opacity: 1 },
              exit: (dir: number) => ({ x: dir >= 0 ? "-100%" : "100%", opacity: 0 }),
            }}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.35, ease: EASE_OUT }}
            drag={isSlider ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={onDragEnd}
            className={clsx("absolute inset-0", isSlider && "touch-pan-y")}
          >
            <Image
              src={images[index]}
              alt={isSlider ? `${title} (${index + 1}/${images.length})` : title}
              fill
              draggable={false}
              className="pointer-events-none object-contain"
              sizes="90vw"
            />
          </motion.div>
        </AnimatePresence>

        {isSlider && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={t.common.previous}
              className={clsx(navButton, "left-3")}
            >
              <ChevronLeft size={22} />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={t.common.next}
              className={clsx(navButton, "right-3")}
            >
              <ChevronRight size={22} />
            </button>

            <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 items-center gap-3 rounded-full bg-black/50 px-3 py-1.5">
              <div className="flex gap-1.5">
                {images.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    aria-label={`${i + 1} / ${images.length}`}
                    aria-current={i === index}
                    className={clsx(
                      "h-2 cursor-pointer rounded-full transition-all",
                      i === index ? "w-5 bg-white" : "w-2 bg-white/50 hover:bg-white/80",
                    )}
                  />
                ))}
              </div>
              <span className="text-xs font-medium text-white tabular-nums">
                {index + 1}/{images.length}
              </span>
            </div>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}
