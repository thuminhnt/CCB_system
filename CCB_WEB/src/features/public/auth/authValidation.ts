const STRICT_EMAIL_REGEX =
  /^[a-zA-Z0-9](?:[a-zA-Z0-9._%+-]{0,62}[a-zA-Z0-9])?@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z]{2,})+$/;

const NATIONAL_ID_REGEX = /^\d{9}$|^\d{12}$/;

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length > 0 && trimmed.length <= 254 && STRICT_EMAIL_REGEX.test(trimmed);
}

export function normalizeNationalId(value: string): string {
  return value.replace(/\D/g, "");
}

export function isValidNationalId(value: string): boolean {
  const normalized = normalizeNationalId(value);
  return NATIONAL_ID_REGEX.test(normalized);
}

export function isValidLoginAccount(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (trimmed.includes("@")) return isValidEmail(trimmed);
  return isValidNationalId(trimmed);
}

export function validatePasswordStrength(password: string): {
  minLength: boolean;
  hasCase: boolean;
} {
  return {
    minLength: password.length > 6,
    hasCase: /[a-z]/.test(password) && /[A-Z]/.test(password),
  };
}
