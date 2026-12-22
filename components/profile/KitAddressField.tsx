"use client";

import Field from "@/components/auth/FormField";
import { authInputClass } from "@/components/auth/authStyles";
import { useI18n } from "@/components/i18n/I18nProvider";
import clsx from "@/lib/clsx";

/**
 * Alamat paket starter kit (form Daftar & Ubah profil): centang = dikirim ke alamat domisili,
 * tidak dicentang = alamat ditulis lengkap sendiri di textarea.
 */
export default function KitAddressField({
  idPrefix,
  same,
  address,
  error,
  onSameChange,
  onAddressChange,
}: {
  idPrefix: string;
  same: boolean;
  address: string;
  error?: string;
  onSameChange: (value: boolean) => void;
  onAddressChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const id = `${idPrefix}-kit-alamat`;

  return (
    <Field id={id} label={t.form.kitAddress} required={!same} error={error}>
      <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm text-koleksi-navy-dark dark:text-ink-dark">
        <input
          type="checkbox"
          checked={same}
          onChange={(e) => onSameChange(e.target.checked)}
          className="size-4 shrink-0 accent-koleksi-navy-dark dark:accent-koleksi-green"
        />
        {t.form.kitSameAddress}
      </label>

      {!same && (
        <textarea
          id={id}
          rows={3}
          required
          maxLength={500}
          autoComplete="shipping street-address"
          placeholder={t.form.kitAddressPlaceholder}
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={clsx(authInputClass, "mt-2 h-auto py-3 leading-6")}
        />
      )}
      <p className="mt-2 text-xs text-koleksi-navy-dark/60 dark:text-ink-dark/60">{t.form.kitAddressHint}</p>
    </Field>
  );
}
