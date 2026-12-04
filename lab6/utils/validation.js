const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const MIN_PASSWORD_LENGTH = 6;

export function validateEmail(email) {
  const value = email.trim();
  if (!value) return "Введіть email";
  if (!EMAIL_RE.test(value)) return "Некоректний email";
  return null;
}

export function validatePassword(password) {
  if (!password) return "Введіть пароль";
  if (password.length < MIN_PASSWORD_LENGTH) return `Мінімум ${MIN_PASSWORD_LENGTH} символів`;
  return null;
}

export function hasErrors(errors) {
  return Object.values(errors).some(Boolean);
}
