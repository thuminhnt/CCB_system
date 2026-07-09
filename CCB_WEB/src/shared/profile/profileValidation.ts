import { VETERAN_STATUSES } from "@/features/admin/veterans/veteran.types";

export type AccountForm = {
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string;
  preferredLanguage: string;
  preferredTheme: string;
};

export type ProfileMeta = {
  nationalId: string;
  roles: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
  mustChangePassword: boolean;
};

export type VeteranProfileForm = {
  fullName: string;
  birthYear: string;
  deathYear: string;
  hometown: string;
  achievements: string;
  status: string;
};

export type AccountFieldErrors = Partial<Record<keyof AccountForm, string>>;
export type VeteranFieldErrors = Partial<Record<keyof VeteranProfileForm, string>>;

const MIN_YEAR = 1900;
const MAX_YEAR = new Date().getFullYear() + 1;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_MAX_LENGTH = 20;

function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, "").slice(0, PHONE_MAX_LENGTH);
}

export function sanitizeProfilePhone(value: string): string {
  return normalizePhone(value);
}

function parseYear(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (!/^\d{4}$/.test(trimmed)) return null;
  const n = Number(trimmed);
  if (!Number.isFinite(n)) return null;
  return Math.trunc(n);
}

export function isDeathYearRequired(status: string): boolean {
  return status === "deceased";
}

export function validateAccountForm(
  form: AccountForm,
  t: (key: string) => string
): AccountFieldErrors {
  const errs: AccountFieldErrors = {};
  if (!form.fullName.trim()) {
    errs.fullName = t("validation.full_name_required");
  }
  const email = form.email.trim();
  if (!email) {
    errs.email = t("validation.required");
  } else if (!EMAIL_RE.test(email)) {
    errs.email = t("validation.email_invalid");
  }
  const phone = normalizePhone(form.phone);
  if (phone && phone.length < 8) {
    errs.phone = t("validation.phone_invalid");
  }
  return errs;
}

export function validateVeteranProfileForm(
  form: VeteranProfileForm,
  t: (key: string) => string
): VeteranFieldErrors {
  const errs: VeteranFieldErrors = {};
  if (!form.fullName.trim()) {
    errs.fullName = t("validation.full_name_required");
  }
  if (!form.status || !VETERAN_STATUSES.includes(form.status as (typeof VETERAN_STATUSES)[number])) {
    errs.status = t("validation.veteran_status_invalid");
  }

  const birth = parseYear(form.birthYear);
  const death = parseYear(form.deathYear);

  if (form.birthYear.trim() && birth === null) {
    errs.birthYear = t("validation.year_invalid");
  } else if (birth != null && (birth < MIN_YEAR || birth > MAX_YEAR)) {
    errs.birthYear = t("validation.year_invalid");
  }

  const deathRequired = isDeathYearRequired(form.status);

  if (deathRequired && !form.deathYear.trim()) {
    errs.deathYear = t("validation.required");
  } else if (form.deathYear.trim() && death === null) {
    errs.deathYear = t("validation.year_invalid");
  } else if (death != null && (death < MIN_YEAR || death > MAX_YEAR)) {
    errs.deathYear = t("validation.year_invalid");
  }

  if (birth != null && death != null && birth > death) {
    errs.deathYear = t("validation.year_range");
  }

  return errs;
}

export function toOptionalYear(value: string): number | null {
  return parseYear(value);
}
