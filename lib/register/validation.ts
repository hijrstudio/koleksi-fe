/**
 * Form "Daftar" — tipe & validasi yang dipakai bersama oleh Client Component (umpan balik instan) dan
 * Server Action (sebelum diteruskan ke backend). Data pribadi & kendaraan memakai aturan form "Ubah profil",
 * ditambah merek & tipe kendaraan wajib (No. rangka & dokumen opsional). Backend tetap memvalidasi ulang
 * (keunikan e-mail/No. HP/VIN/plat, kata sandi bocor, wilayah, merek/tipe).
 */

import { passwordStrengthError } from "@/lib/auth/password";
import type { Dictionary } from "@/lib/i18n/dictionaries/types";
import {
  OTHER_OPTION,
  PROFILE_FIELDS,
  type ProfileErrorKey,
  type ProfileFormValues,
  errorKeyFor,
  validateProfile,
} from "@/lib/profile/validation";

export interface RegisterFormValues extends ProfileFormValues {
  email: string;
  password: string;
  password_confirmation: string;
  heard_from: string;
}

export const REGISTER_FIELDS = [
  "email",
  "password",
  "password_confirmation",
  ...PROFILE_FIELDS,
  "heard_from",
] as const satisfies readonly (keyof RegisterFormValues)[];

export type RegisterErrorKey =
  | ProfileErrorKey
  | "email"
  | "password"
  | "password_confirmation"
  | "heard_from";

export type RegisterErrors = Partial<Record<RegisterErrorKey, string>>;

export const EMPTY_REGISTER_VALUES: RegisterFormValues = {
  email: "",
  password: "",
  password_confirmation: "",
  nama_lengkap: "",
  nama_panggilan: "",
  tgl_lahir: "",
  jenis_kelamin: "",
  no_hp: "",
  alamat: "",
  kit_same_address: true,
  kit_address: "",
  city_code: "",
  district_code: "",
  village_code: "",
  has_vehicle: "ya",
  vin: "",
  plat_kode: "",
  plat_nomor: "",
  plat_seri: "",
  plat_status: "permanen",
  vehicle_brand_id: "",
  vehicle_model_id: "",
  brand_other: "",
  model_other: "",
  tahun: "",
  heard_from: "",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegister(
  v: RegisterFormValues,
  docs: { count: number; bytes: number },
  m: Dictionary["validation"],
): RegisterErrors {
  const e: RegisterErrors = validateProfile(
    v,
    {
      count: docs.count,
      newCount: docs.count,
      newBytes: docs.bytes,
    },
    m,
  );

  const email = v.email.trim();
  if (!email) e.email = m.emailRequired;
  else if (email.length > 255 || !EMAIL_PATTERN.test(email)) e.email = m.emailInvalid;

  if (!v.password) {
    e.password = m.passwordRequired;
  } else {
    const passwordError = passwordStrengthError(v.password, m);
    if (passwordError) e.password = passwordError;
  }

  if (!v.password_confirmation) e.password_confirmation = m.repeatPassword;
  else if (v.password_confirmation !== v.password) e.password_confirmation = m.passwordMismatch;

  if (v.has_vehicle === "ya") {
    // Merek & tipe wajib: dari daftar, atau "lain" lalu ditulis (dicek validateProfile)
    if (!v.vehicle_brand_id) e.vehicle_brand_id = m.brandRequired;
    else if (v.vehicle_brand_id !== OTHER_OPTION && !v.vehicle_model_id) e.vehicle_model_id = m.modelRequired;
  }

  // Pendaftar baru menerima paket starter kit: alamat domisili wajib kalau paket dikirim ke sana
  if (v.kit_same_address && !v.alamat.trim()) e.alamat = m.addressForKit;

  if (v.heard_from.length > 60) e.heard_from = m.invalidChoice;

  return e;
}

/** Field API backend → kunci error di form. */
export function registerErrorKeyFor(apiField: string): RegisterErrorKey | null {
  if (apiField === "email" || apiField === "password" || apiField === "heard_from") return apiField;
  if (apiField === "password_confirmation") return "password_confirmation";

  return errorKeyFor(apiField);
}
