"use server";

import { updateTag } from "next/cache";
import { ApiError } from "@/lib/api/client";
import { getSessionToken } from "@/lib/auth/session";
import { requestI18n } from "@/lib/i18n/request";
import { createEventPayment, createEventRegistration, type CreatedRegistration } from "@/services/eventRegistration";
import type { EventRegistrationInput, IuranPayment, Locale } from "@/types";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";

const SLUG = /^[a-z0-9-]{1,190}$/;
const CODE = /^[A-Z0-9-]{1,32}$/;

type Failure = { ok: false; message: string; expired?: boolean };

/** Pesan backend berbahasa Indonesia; di halaman EN dipakai terjemahan menurut field yang salah. */
function failure(error: unknown, t: Dictionary, locale: Locale, context: string): Failure {
  if (error instanceof ApiError) {
    if (error.status === 401) return { ok: false, expired: true, message: t.auth.sessionExpired };
    if (error.status === 429) return { ok: false, message: t.payment.tooOften };

    const errors = (error.body as { errors?: Record<string, string[]> } | undefined)?.errors;
    const field = error.status === 422 && errors ? Object.keys(errors)[0] : undefined;
    if (field && errors?.[field]?.[0]) {
      const translated = (t.eventRegistration.errors as Record<string, string>)[field.split(".")[0]];
      return { ok: false, message: locale === "id" ? errors[field][0] : (translated ?? t.eventRegistration.errors.failed) };
    }
  }

  console.error(`[${context}]`, error instanceof ApiError ? error.status : error);
  return { ok: false, message: t.eventRegistration.errors.failed };
}

export async function registerForEvent(
  slug: string,
  input: EventRegistrationInput,
  lang?: string,
): Promise<{ ok: true; data: CreatedRegistration } | Failure> {
  const { locale, t } = await requestI18n(lang);
  const token = await getSessionToken();
  if (!token) return { ok: false, expired: true, message: t.auth.sessionExpired };
  if (!SLUG.test(slug)) return { ok: false, message: t.eventRegistration.errors.failed };

  try {
    const data = await createEventRegistration(token, slug, input);
    updateTag(`events:${slug}`); // sisa kuota di halaman kegiatan

    return { ok: true, data };
  } catch (error) {
    return failure(error, t, locale, "registerForEvent");
  }
}

export async function startEventPayment(
  code: string,
  lang?: string,
): Promise<{ ok: true; payment: IuranPayment } | Failure> {
  const { locale, t } = await requestI18n(lang);
  const token = await getSessionToken();
  if (!token) return { ok: false, expired: true, message: t.auth.sessionExpired };
  if (!CODE.test(code)) return { ok: false, message: t.eventRegistration.errors.failed };

  try {
    return { ok: true, payment: await createEventPayment(token, code) };
  } catch (error) {
    return failure(error, t, locale, "startEventPayment");
  }
}
