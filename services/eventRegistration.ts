import "server-only";

import { apiFetch } from "@/lib/api/client";
import { API_ENDPOINTS } from "@/lib/api/endpoints";
import type { EventRegistration, EventRegistrationInput, IuranPayment } from "@/types";

const memberHeaders = (token: string) => ({ Authorization: `Bearer ${token}` });

export interface CreatedRegistration {
  code: string;
  status: EventRegistration["status"];
  /** null = gratis, langsung terkonfirmasi. */
  payment: IuranPayment | null;
}

/** Daftar kegiatan untuk member & keluarganya. Harga dihitung backend. */
export async function createEventRegistration(
  token: string,
  slug: string,
  input: EventRegistrationInput,
): Promise<CreatedRegistration> {
  const { data } = await apiFetch<{ data: CreatedRegistration }>(API_ENDPOINTS.eventRegister(slug), {
    method: "POST",
    headers: { ...memberHeaders(token), "Content-Type": "application/json" },
    body: JSON.stringify(input),
    revalidate: false,
  });

  return data;
}

/** QRIS untuk pendaftaran yang belum dibayar (yang masih berlaku dipakai ulang). */
export async function createEventPayment(token: string, code: string): Promise<IuranPayment> {
  const { data } = await apiFetch<{ data: IuranPayment }>(API_ENDPOINTS.eventRegistrationPayment(code), {
    method: "POST",
    headers: memberHeaders(token),
    revalidate: false,
  });

  return data;
}

/** Pendaftaran kegiatan milik member, terbaru dulu. */
export async function getEventRegistrations(token: string): Promise<EventRegistration[]> {
  const { data } = await apiFetch<{ data: EventRegistration[] }>(API_ENDPOINTS.eventRegistrations, {
    headers: memberHeaders(token),
    revalidate: false,
  });

  return data;
}
