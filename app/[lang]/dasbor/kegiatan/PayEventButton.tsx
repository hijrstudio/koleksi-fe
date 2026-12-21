"use client";

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { startEventPayment } from "@/app/actions/eventRegistration";
import { format, useI18n } from "@/components/i18n/I18nProvider";
import QrisDialog, { useQris } from "@/components/payment/QrisDialog";
import { expiredPath } from "@/lib/auth/validation";

/** Lanjutkan pembayaran pendaftaran yang belum lunas. */
export default function PayEventButton({
  code,
  title,
  persons,
  total,
}: {
  code: string;
  title: string;
  persons: number;
  total: number;
}) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const m = t.eventRegistration;
  const triggerRef = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => startEventPayment(code, locale), [code, locale]);
  const onClose = useCallback(() => {
    triggerRef.current?.focus();
    router.refresh();
  }, [router]);
  const qris = useQris({ start, expiredUrl: expiredPath("/dasbor/kegiatan", locale), onClose });

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={qris.start}
        disabled={qris.starting}
        aria-haspopup="dialog"
        className="mt-4 inline-flex h-10 items-center justify-center rounded-full bg-koleksi-navy-dark px-6 text-sm font-bold text-white transition hover:bg-koleksi-navy focus-visible:ring-2 focus-visible:ring-koleksi-green focus-visible:ring-offset-2 focus-visible:outline-none disabled:opacity-60 dark:bg-koleksi-green dark:hover:bg-koleksi-green-dark"
      >
        {m.payNow}
      </button>
      <QrisDialog
        qris={qris}
        title={m.dialogTitle}
        lines={[{ label: format(m.lineLabel, { title, count: persons }), amount: total }]}
        successMessage={m.successMessage}
      />
    </>
  );
}
