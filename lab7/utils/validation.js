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

export function validateUsername(username) {
  const value = username.trim();
  if (!value) return "Введіть ім'я";
  if (value.length > 50) return "Не більше 50 символів";
  return null;
}

export function validatePhone(phone) {
  const value = phone.replace(/[\s()-]/g, "");
  if (!value) return "Введіть телефон";
  if (!/^(\+?380|0)\d{9}$/.test(value)) return "Формат: +380XXXXXXXXX або 0XXXXXXXXX";
  return null;
}

export function validateAddress(address) {
  const value = address.trim();
  if (!value) return "Введіть адресу доставки";
  if (value.length < 5) return "Вкажіть місто, вулицю або відділення";
  return null;
}
