const MESSAGES = {
  "auth/invalid-email": "Некоректна адреса електронної пошти.",
  "auth/missing-email": "Введіть адресу електронної пошти.",
  "auth/missing-password": "Введіть пароль.",
  "auth/user-not-found": "Користувача з такою поштою не знайдено.",
  "auth/wrong-password": "Неправильний пароль.",
  "auth/invalid-credential": "Неправильна пошта або пароль.",
  "auth/invalid-login-credentials": "Неправильна пошта або пароль.",
  "auth/user-mismatch": "Пароль не відповідає поточному акаунту.",
  "auth/email-already-in-use": "Акаунт з такою поштою вже існує.",
  "auth/weak-password": "Пароль занадто простий — мінімум 6 символів.",
  "auth/user-disabled": "Цей акаунт заблоковано.",
  "auth/too-many-requests": "Забагато спроб. Спробуйте трохи пізніше.",
  "auth/network-request-failed": "Немає з'єднання з сервером. Перевірте інтернет.",
  "auth/requires-recent-login": "Потрібно повторно ввести пароль.",
  "auth/operation-not-allowed": "Вхід за email і паролем не увімкнено у Firebase Console.",
  "permission-denied": "Доступ заборонено правилами безпеки Firestore.",
  "unavailable": "Firestore недоступний. Перевірте з'єднання.",
  "not-found": "Документ не знайдено.",
  "app/uid-mismatch": "Можна працювати лише з власним профілем.",
  "app/not-authenticated": "Потрібно увійти в акаунт.",
};

export function getErrorMessage(error) {
  if (!error) return "";
  return MESSAGES[error.code] ?? error.message ?? "Сталася невідома помилка.";
}
