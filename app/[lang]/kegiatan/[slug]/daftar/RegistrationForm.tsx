"use client";

import { useCallback, useRef, useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { registerForEvent, startEventPayment } from "@/app/actions/eventRegistration";
import FormField from "@/components/auth/FormField";
import RadioGroup from "@/components/auth/RadioGroup";
import SelectInput from "@/components/auth/SelectInput";
import { authErrorClass, authInputClass, authSectionTitleClass, authSubmitClass } from "@/components/auth/authStyles";
import { format, useI18n, useLocalizePath } from "@/components/i18n/I18nProvider";
import QrisDialog, { useQris } from "@/components/payment/QrisDialog";
import { expiredPath } from "@/lib/auth/validation";
import formatRupiah from "@/lib/formatRupiah";
import type { EventRegistrationSettings } from "@/types";

interface Person {
  id: number;
  name: string;
  type: "adult" | "child";
  /** Usia (string dari <select>); hanya untuk anak. */
  age: string;
  shirt: string;
}

/** Harga tampilan saja; nominal yang ditagih selalu dihitung backend dari usia. */
function priceOf(person: Person, settings: EventRegistrationSettings): number | null {
  if (person.type === "adult") return settings.price_adult;
  if (person.age === "") return null;
  return Number(person.age) < settings.toddler_max_age ? 0 : settings.price_child;
}

export default function RegistrationForm({
  slug,
  title,
  settings,
  defaultName,
  defaultPhone,
}: {
  slug: string;
  title: string;
  settings: EventRegistrationSettings;
  defaultName: string;
  defaultPhone: string;
}) {
  const router = useRouter();
  const localize = useLocalizePath();
  const { locale, t } = useI18n();
  const m = t.eventRegistration;
  const nextId = useRef(2);
  const [phone, setPhone] = useState(defaultPhone);
  const [people, setPeople] = useState<Person[]>([{ id: 1, name: defaultName, type: "adult", age: "", shirt: "" }]);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const expiredUrl = expiredPath(`/kegiatan/${slug}/daftar`, locale);
  const myEvents = localize("/dasbor/kegiatan");

  const start = useCallback(() => startEventPayment(code, locale), [code, locale]);
  // Lunas maupun belum, lanjut ke "Kegiatan Saya": pendaftaran yang belum dibayar bisa dilanjutkan di sana
  const onClose = useCallback(() => router.push(myEvents), [router, myEvents]);
  const qris = useQris({ start, expiredUrl, onClose });

  const ages = Array.from({ length: settings.child_max_age }, (_, age) => ({
    value: String(age),
    label: age === 0 ? m.underOne : format(m.years, { age }),
  }));
  const total = people.reduce((sum, person) => sum + (priceOf(person, settings) ?? 0), 0);
  const limit = Math.min(settings.max_participants, settings.seats_left ?? Infinity);

  const update = (id: number, patch: Partial<Person>) =>
    setPeople((list) => list.map((person) => (person.id === id ? { ...person, ...patch } : person)));

  function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const result = await registerForEvent(
        slug,
        {
          phone,
          participants: people.map((person) => ({
            name: person.name.trim(),
            age: person.type === "child" ? Number(person.age) : null,
            shirt_size: person.shirt || null,
          })),
        },
        locale,
      );
      if (!result.ok) {
        if (result.expired) router.push(expiredUrl);
        setError(result.message);
        return;
      }
      if (!result.data.payment) {
        router.push(myEvents); // gratis: langsung terkonfirmasi
        return;
      }
      setCode(result.data.code);
      qris.show(result.data.payment);
    });
  }

  return (
    <>
      <form onSubmit={submit} className="mt-8 space-y-8">
        <FormField id="phone" label={m.phone} required>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            maxLength={20}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className={authInputClass}
          />
          <p className="mt-2 text-xs text-koleksi-navy-dark/60 dark:text-ink-dark/60">{m.phoneHint}</p>
        </FormField>

        <section>
          <h2 className={authSectionTitleClass}>{m.participants}</h2>
          <p className="mt-2 text-sm text-koleksi-navy-dark/70 dark:text-ink-dark/60">
            {settings.price_by_age ? format(m.participantsHint, { age: settings.child_max_age }) : m.participantsHintFlat}
          </p>

          <ol className="mt-5 space-y-5">
            {people.map((person, index) => {
              const price = priceOf(person, settings);
              return (
                <li key={person.id} className="rounded-xl border border-border-light p-5 dark:border-border-dark">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-sm font-bold text-koleksi-navy-dark dark:text-ink-dark">
                      {format(m.participantNumber, { number: index + 1 })}
                    </h3>
                    <div className="flex items-center gap-3">
                      {price !== null && (
                        <span className="text-sm font-bold text-koleksi-navy-dark dark:text-ink-dark">
                          {price > 0 ? formatRupiah(price) : m.free}
                        </span>
                      )}
                      {people.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setPeople((list) => list.filter((p) => p.id !== person.id))}
                          aria-label={format(m.removeParticipant, { number: index + 1 })}
                          className="rounded-full p-2 text-koleksi-navy-dark/60 transition hover:text-red-600 focus-visible:ring-2 focus-visible:ring-koleksi-green focus-visible:outline-none dark:text-ink-dark/60"
                        >
                          <Trash2 size={16} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                      <FormField id={`name-${person.id}`} label={m.name} required>
                        <input
                          id={`name-${person.id}`}
                          required
                          maxLength={120}
                          value={person.name}
                          onChange={(e) => update(person.id, { name: e.target.value })}
                          className={authInputClass}
                        />
                      </FormField>
                    </div>
                    {settings.price_by_age && (
                      <FormField id={`type-${person.id}`} label={m.category} required>
                        <RadioGroup
                          name={`type-${person.id}`}
                          ariaLabelledBy={`type-${person.id}-label`}
                          value={person.type}
                          onChange={(type) => update(person.id, { type, age: "" })}
                          options={[
                            { value: "adult", label: m.adult },
                            { value: "child", label: format(m.childUnder, { age: settings.child_max_age }) },
                          ]}
                        />
                      </FormField>
                    )}
                    {person.type === "child" && (
                      <FormField id={`age-${person.id}`} label={m.age} required>
                        <SelectInput
                          id={`age-${person.id}`}
                          required
                          options={ages}
                          value={person.age}
                          onChange={(e) => update(person.id, { age: e.target.value })}
                        />
                      </FormField>
                    )}
                    {settings.shirt_sizes.length > 0 && (
                      <FormField id={`shirt-${person.id}`} label={m.shirtSize} required>
                        <SelectInput
                          id={`shirt-${person.id}`}
                          required
                          options={settings.shirt_sizes}
                          value={person.shirt}
                          onChange={(e) => update(person.id, { shirt: e.target.value })}
                        />
                      </FormField>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>

          {people.length < limit && (
            <button
              type="button"
              onClick={() =>
                setPeople((list) => [...list, { id: nextId.current++, name: "", type: "adult", age: "", shirt: "" }])
              }
              className="mt-5 inline-flex h-10 items-center gap-1.5 rounded-full border border-koleksi-navy-dark/30 px-5 text-sm font-bold text-koleksi-navy-dark transition hover:border-koleksi-green hover:text-koleksi-green dark:border-ink-dark/40 dark:text-ink-dark"
            >
              <Plus size={16} aria-hidden="true" /> {m.addParticipant}
            </button>
          )}
        </section>

        <div className="border-t border-border-light pt-6 dark:border-border-dark">
          <div className="flex items-baseline justify-between gap-3 text-koleksi-navy-dark dark:text-ink-dark">
            <span className="text-sm">{format(m.totalFor, { count: people.length })}</span>
            <span className="text-2xl font-bold">{total > 0 ? formatRupiah(total) : m.free}</span>
          </div>
          {error && (
            <p role="alert" className={authErrorClass}>
              {error}
            </p>
          )}
          <button type="submit" disabled={pending} className={`${authSubmitClass} mt-6 w-full sm:w-auto`}>
            {pending ? t.auth.processing : total > 0 ? m.continueToPayment : m.register}
          </button>
        </div>
      </form>

      <QrisDialog
        qris={qris}
        title={m.dialogTitle}
        lines={[{ label: format(m.lineLabel, { title, count: people.length }), amount: qris.payment?.amount ?? total }]}
        successMessage={m.successMessage}
      />
    </>
  );
}
