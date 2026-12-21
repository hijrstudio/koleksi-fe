"use client";

import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { refreshDashboard, startIuranPayment } from "@/app/actions/payment";
import QrisDialog, { useQris } from "@/components/payment/QrisDialog";
import { format, useI18n } from "@/components/i18n/I18nProvider";
import { expiredPath } from "@/lib/auth/validation";
import { formatPlainDate } from "@/lib/formatDate";

/** Tombol "Bayar Iuran" / "Daftar Ulang" → dialog QRIS. */
export default function PayIuranButton({ label, className }: { label: string; className?: string }) {
  const router = useRouter();
  const { locale, t } = useI18n();
  const m = t.payment;
  const triggerRef = useRef<HTMLButtonElement>(null);

  const start = useCallback(() => startIuranPayment(locale), [locale]);
  const onClose = useCallback(
    (succeeded: boolean) => {
      triggerRef.current?.focus();
      // Kartu iuran, status & masa berlaku di Dasbor dimuat ulang (kartu hilang kalau sudah lunas)
      if (succeeded) void refreshDashboard().then(() => router.refresh());
    },
    [router],
  );
  const qris = useQris({ start, expiredUrl: expiredPath("/dasbor", locale), onClose });
  const activeUntil = qris.payment?.membership?.active_until;

  return (
    <>
      <button ref={triggerRef} type="button" onClick={qris.start} disabled={qris.starting} aria-haspopup="dialog" className={className}>
        {label}
      </button>
      <QrisDialog
        qris={qris}
        title={m.dialogTitle}
        lines={(qris.payment?.items ?? []).map((item) => ({
          label: format(m.fee, { period: item.period_label }),
          amount: item.amount,
        }))}
        successMessage={`${m.activeNow}${activeUntil ? format(m.activeUntil, { date: formatPlainDate(activeUntil, locale, "long") }) : ""}.`}
      />
    </>
  );
}
