const MESSAGES = {
  // Supabase Auth
  invalid_credentials: "Неправильна пошта або пароль.",
  email_not_confirmed: "Пошту не підтверджено. Перейдіть за посиланням з листа.",
  user_already_exists: "Акаунт з такою поштою вже існує.",
  email_exists: "Акаунт з такою поштою вже існує.",
  email_address_invalid: "Некоректна адреса електронної пошти.",
  weak_password: "Пароль занадто простий.",
  same_password: "Новий пароль має відрізнятися від поточного.",
  signup_disabled: "Реєстрацію вимкнено в налаштуваннях проєкту.",
  over_request_rate_limit: "Забагато спроб. Спробуйте трохи пізніше.",
  over_email_send_rate_limit: "Забагато листів. Вимкніть Confirm email у налаштуваннях проєкту.",
  reauthentication_needed: "Увійдіть ще раз, щоб змінити пароль.",
  session_not_found: "Сесія завершилася. Увійдіть ще раз.",
  // Postgres і Data API
  42501: "Доступ заборонено політикою безпеки.",
  "42P01": "Таблицю не знайдено. Виконайте supabase/schema.sql.",
  PGRST205: "Таблицю не знайдено. Виконайте supabase/schema.sql.",
  PGRST116: "Запис не знайдено.",
  PGRST303: "Сесія завершилася. Увійдіть ще раз.",
  "22P02": "Некоректний запит.",
  23514: "Дані не пройшли перевірку в базі.",
};

export function getErrorMessage(error) {
  if (!error) return "";
  if (MESSAGES[error.code]) return MESSAGES[error.code];
  if (/network request failed|failed to fetch|fetch failed/i.test(error.message ?? "")) {
    return "Немає з'єднання з сервером. Перевірте інтернет.";
  }
  return error.message || "Сталася невідома помилка.";
}
