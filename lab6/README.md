# Лабораторна робота №6

**Тема:** Хмарна інфраструктура мобільних застосунків: Firebase та Firestore.

**Студент:** Волошин Олександр Олександрович, ІПЗ-24-5

## Опис проєкту

Мобільний застосунок «Профіль користувача» на React Native (Expo SDK 58, Expo Router) з бекендом на Firebase. Користувач реєструється або входить за email і паролем (Firebase Authentication), заповнює профіль — ім'я, вік, місто, — який зберігається у Cloud Firestore в документі `users/{uid}`. Профіль можна редагувати, з акаунта можна вийти, скинути пароль через лист на пошту або повністю видалити акаунт разом із документом профілю після повторного введення пароля. Сесія зберігається між запусками застосунку в AsyncStorage. Проєкт створено командою `npx create-expo-app@latest`, демонстраційний код прибрано через `npm run reset-project`, бібліотеки встановлено через `npx expo install firebase @react-native-async-storage/async-storage`.

| Екран | Файл | Що реалізовано |
|---|---|---|
| **Вхід** | `app/(auth)/login.jsx` | Email і пароль, перевірка полів, повідомлення про помилки Firebase українською, посилання на реєстрацію та відновлення пароля |
| **Реєстрація** | `app/(auth)/register.jsx` | Email, пароль, підтвердження пароля; після створення акаунта одразу створюється документ `users/{uid}` |
| **Відновлення пароля** | `app/(auth)/forgot-password.jsx` | Надсилання листа для скидання пароля через `sendPasswordResetEmail` |
| **Профіль** | `app/(app)/index.jsx` | Ім'я, вік, місто з Firestore, email і UID акаунта, шлях до документа, попередження про незаповнений профіль, вихід, «Видалити акаунт» з `Alert.alert()` |
| **Редагування** | `app/(app)/edit-profile.jsx` | Форма з трьома полями, валідація, збереження через `updateDoc` |
| **Видалення акаунта** | `app/(app)/delete-account.jsx` | Повторна автентифікація паролем, видалення документа `users/{uid}` і акаунта Firebase |

### Firebase

Ініціалізація — у `config/firebase.js`. Конфігурація веб-застосунку Firebase читається зі змінних оточення `EXPO_PUBLIC_FIREBASE_*` з файлу `.env` (шаблон — `.env.example`), тому ключі не потрапляють у репозиторій. Для React Native `auth` створюється через `initializeAuth(app, { persistence: getReactNativePersistence(AsyncStorage) })` — так сесія переживає перезапуск застосунку. Якщо `.env` не заповнено, застосунок показує екран з підказкою, а не падає.

| Операція | API Firebase |
|---|---|
| Реєстрація | `createUserWithEmailAndPassword(auth, email, password)` |
| Вхід | `signInWithEmailAndPassword(auth, email, password)` |
| Вихід | `signOut(auth)` |
| Скидання пароля | `sendPasswordResetEmail(auth, email)` |
| Стан авторизації | `onAuthStateChanged(auth, callback)` у `AuthContext` |
| Створення профілю | `setDoc(doc(db, "users", uid), {...})` одразу після реєстрації |
| Читання профілю | `getDoc(doc(db, "users", uid))` після входу |
| Зміна профілю | `updateDoc(ref, { name, age, city, updatedAt })` |
| Повторний вхід | `reauthenticateWithCredential(user, EmailAuthProvider.credential(email, password))` |
| Видалення | `deleteDoc(ref)`, потім `deleteUser(user)` |

Документ профілю має поля `email`, `name`, `age` (ціле число або `null`), `city`, `createdAt`, `updatedAt` (`serverTimestamp()`).

### Захист доступу

Перевірку uid зроблено на двох рівнях:

- **у клієнті** — усі запити до Firestore проходять через `services/userService.js`. Функція `ownDocRef(uid)` будує посилання на документ лише тоді, коли переданий `uid` збігається з `auth.currentUser.uid`; інакше кидає помилку `app/uid-mismatch` і запит не виконується;
- **на сервері** — правила `firestore.rules`: користувач може читати, створювати, змінювати й видаляти тільки `users/{userId}`, де `userId == request.auth.uid`; при записі перевіряються набір полів, тип і довжина рядків, вік від 1 до 120 і те, що `email` збігається з email у токені. Усі інші шляхи заборонено.

```
match /users/{userId} {
  allow read, delete: if isOwner(userId);
  allow create, update: if isOwner(userId) && isValidProfile(request.resource.data);
}
match /{document=**} {
  allow read, write: if false;
}
```

Правила перевірено запитами до Firestore REST API з токеном користувача `student@example.com`:

| Запит | Результат |
|---|---|
| Читання власного `users/{uid}` | `200 OK` |
| Читання чужого документа | `403 PERMISSION_DENIED` |
| Запис у чужий документ | `403 PERMISSION_DENIED` |
| Запис у свій документ з `age = 500` | `403 PERMISSION_DENIED` |
| Список `users` без авторизації | `403 PERMISSION_DENIED` |

### Навігація та AuthContext

`context/AuthContext.jsx` зберігає поточного користувача, прапорець `initializing`, профіль із Firestore і всі дії: `register`, `login`, `logout`, `resetPassword`, `updateProfile`, `deleteAccount`. Підписка `onAuthStateChanged` встановлюється один раз у `AuthProvider`; після входу контекст завантажує профіль через `getDoc`.

Маршрути поділено на дві групи Expo Router:

- `(auth)` — вхід, реєстрація, відновлення пароля. `app/(auth)/_layout.jsx` повертає `<Redirect href="/" />`, якщо користувач уже авторизований;
- `(app)` — профіль, редагування, видалення. `app/(app)/_layout.jsx` повертає `<Redirect href="/login" />`, якщо користувача немає.

Поки Firebase відновлює сесію з AsyncStorage, обидві групи показують індикатор завантаження. Після входу, реєстрації, виходу чи видалення акаунта екран змінюється автоматично — завдяки `onAuthStateChanged` і `Redirect`, без ручних переходів.

Інтерфейсна логіка:

- помилки Firebase (`auth/invalid-credential`, `auth/email-already-in-use`, `auth/weak-password`, `permission-denied` тощо) перекладено українською у `utils/firebaseErrors.js`;
- поля форм підсвічуються червоним із текстом помилки, пароль можна показати кнопкою з оком;
- вихід і видалення акаунта підтверджуються нативним `Alert.alert()`;
- безпечні зони екрана враховано через `SafeAreaProvider` і `SafeAreaView`, клавіатура не перекриває поля завдяки `KeyboardAvoidingView`.

### Структура

```
lab6/
├── app/
│   ├── _layout.jsx              # SafeAreaProvider + AuthProvider + Slot
│   ├── (auth)/
│   │   ├── _layout.jsx          # Redirect на "/" для авторизованого
│   │   ├── login.jsx
│   │   ├── register.jsx
│   │   └── forgot-password.jsx
│   └── (app)/
│       ├── _layout.jsx          # Redirect на "/login" без авторизації
│       ├── index.jsx            # профіль
│       ├── edit-profile.jsx
│       └── delete-account.jsx
├── components/                  # AppButton, FormField, FormScreen, AuthHeader, InfoRow, Notice, ...
├── config/firebase.js           # initializeApp, initializeAuth + AsyncStorage, Firestore
├── context/AuthContext.jsx
├── services/userService.js      # setDoc / getDoc / updateDoc / deleteDoc з перевіркою uid
├── utils/                       # переклад помилок Firebase, валідація
├── constants/theme.js
├── firestore.rules              # Firestore Security Rules
├── firebase.json                # шлях до правил і налаштування емуляторів
└── .env.example                 # шаблон конфігурації Firebase
```

## Інструкція з запуску

### Що потрібно встановити

- [Node.js](https://nodejs.org/) версії 20 або новіше;
- [Git](https://git-scm.com/);
- [Android Studio](https://developer.android.com/studio) зі створеним віртуальним пристроєм: **Device Manager → Create Virtual Device**.

### Налаштування Firebase

1. Створіть проєкт у [Firebase Console](https://console.firebase.google.com/).
2. **Build → Authentication → Get started → Sign-in method** — увімкніть **Email/Password**.
3. **Build → Firestore Database → Create database** — оберіть регіон і режим **production**.
4. На вкладці **Rules** бази даних вставте вміст файлу `firestore.rules` і натисніть **Publish**.
5. **Project settings → General → Your apps → Web (`</>`)** — зареєструйте веб-застосунок і скопіюйте об'єкт `firebaseConfig`.

### Запуск

1. Клонуйте репозиторій і перейдіть у папку лабораторної:

   ```bash
   git clone https://github.com/Simpson4ik/MobileLabsRN2026.git
   cd MobileLabsRN2026/lab6
   ```

2. Встановіть залежності:

   ```bash
   npm install
   ```

3. Створіть файл `.env` з шаблону і вставте значення з `firebaseConfig`:

   ```bash
   cp .env.example .env
   ```

   ```
   EXPO_PUBLIC_FIREBASE_API_KEY=...
   EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=...
   EXPO_PUBLIC_FIREBASE_PROJECT_ID=...
   EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=...
   EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
   EXPO_PUBLIC_FIREBASE_APP_ID=...
   EXPO_PUBLIC_USE_FIREBASE_EMULATORS=false
   ```

4. Запустіть емулятор в Android Studio (**Device Manager → ▶**).

5. Запустіть застосунок:

   ```bash
   npx expo start --android
   ```

   Після зміни `.env` або якщо застосунок не оновлюється, запустіть з очищенням кешу: `npx expo start --clear`. Якщо телефон і комп'ютер у різних мережах — `npx expo start --tunnel`.

### Запуск з Firebase Local Emulator Suite (необов'язково)

Застосунок можна перевірити без хмарного проєкту на локальних емуляторах Auth і Firestore (потрібна Java 11+). У `.env` вкажіть будь-який `EXPO_PUBLIC_FIREBASE_PROJECT_ID`, що починається з `demo-` (наприклад, `demo-lab6`), будь-які інші значення і `EXPO_PUBLIC_USE_FIREBASE_EMULATORS=true`, після чого запустіть:

```bash
npx firebase-tools emulators:start --only auth,firestore --project demo-lab6
```

Емулятор Firestore одразу застосовує правила з `firestore.rules`. Дані видно в Emulator UI за адресою `http://127.0.0.1:4000`, а листи для скидання пароля — на вкладці **Authentication**.

## Скріншоти

| Вхід | Реєстрація (валідація) | Відновлення пароля |
|:---:|:---:|:---:|
| <img src="screenshots/login.png" width="200" alt="Вхід"> | <img src="screenshots/register.png" width="200" alt="Реєстрація"> | <img src="screenshots/forgot-password.png" width="200" alt="Відновлення пароля"> |

| Новий профіль | Валідація форми | Редагування профілю |
|:---:|:---:|:---:|
| <img src="screenshots/profile-empty.png" width="200" alt="Новий профіль"> | <img src="screenshots/edit-validation.png" width="200" alt="Валідація форми"> | <img src="screenshots/edit-profile.png" width="200" alt="Редагування профілю"> |

| Заповнений профіль | Підтвердження виходу | Підтвердження видалення |
|:---:|:---:|:---:|
| <img src="screenshots/profile.png" width="200" alt="Заповнений профіль"> | <img src="screenshots/logout.png" width="200" alt="Підтвердження виходу"> | <img src="screenshots/delete-alert.png" width="200" alt="Підтвердження видалення"> |

| Повторна автентифікація | Акаунт видалено | Вхід видаленим акаунтом |
|:---:|:---:|:---:|
| <img src="screenshots/delete-reauth.png" width="200" alt="Повторна автентифікація"> | <img src="screenshots/deleted.png" width="200" alt="Акаунт видалено"> | <img src="screenshots/login-deleted.png" width="200" alt="Вхід видаленим акаунтом"> |

Документ `users/{uid}` у Cloud Firestore (Emulator UI):

<img src="screenshots/firestore.png" width="700" alt="Документ users/{uid} у Firestore">

## Висновки

Під час роботи я ознайомився з концепцією «бекенд як сервіс»: замість власного сервера застосунок використовує готові хмарні сервіси Firebase — Authentication для облікових записів і Cloud Firestore для даних. Я підключив Firebase JS SDK до Expo-проєкту, налаштував збереження сесії через `initializeAuth` з `getReactNativePersistence(AsyncStorage)` і виніс конфігурацію в змінні `EXPO_PUBLIC_*`. Стан авторизації зібрано в `AuthContext` з підпискою `onAuthStateChanged`, а захищену навігацію побудовано на групах маршрутів `(auth)` і `(app)` з компонентом `Redirect`. Профіль користувача зберігається в документі `users/{uid}`, з яким застосунок працює методами `setDoc`, `getDoc`, `updateDoc` і `deleteDoc`. Доступ обмежено двічі: клієнтською перевіркою uid і Firestore Security Rules, які також валідують дані. Перевірка показала, що для видалення акаунта Firebase вимагає «свіжий» вхід, тому перед `deleteUser` виконується `reauthenticateWithCredential`, а документ профілю видаляється раніше за акаунт — поки правила ще дозволяють доступ.

### Відповіді на контрольні запитання

**1. Якими методами Firebase Authentication реєструють користувача, виконують вхід, вихід і скидання пароля? Як застосунок дізнається про зміну стану авторизації (onAuthStateChanged)?**

Усі методи модульного SDK імпортуються з `firebase/auth` і першим аргументом приймають об'єкт `auth`:

| Дія | Метод |
|---|---|
| Реєстрація | `createUserWithEmailAndPassword(auth, email, password)` — створює акаунт і одразу виконує вхід, повертає `UserCredential` з `user` |
| Вхід | `signInWithEmailAndPassword(auth, email, password)` |
| Вихід | `signOut(auth)` |
| Скидання пароля | `sendPasswordResetEmail(auth, email)` — Firebase надсилає лист із посиланням на сторінку зміни пароля |
| Повторний вхід | `reauthenticateWithCredential(user, EmailAuthProvider.credential(email, password))` — потрібен перед чутливими діями (видалення, зміна пароля) |
| Видалення | `deleteUser(user)` |

У разі помилки метод відхиляє проміс з `error.code`, наприклад `auth/invalid-credential` або `auth/email-already-in-use`. З увімкненим захистом від перебору email `sendPasswordResetEmail` не повідомляє, чи існує адреса, тому застосунок пише «якщо акаунт існує, лист надіслано».

`onAuthStateChanged(auth, callback)` підписує функцію на зміни стану авторизації й повертає функцію відписки. Callback викликається один раз після ініціалізації (з користувачем, відновленим з AsyncStorage, або з `null`), а потім після кожного входу, реєстрації, виходу чи видалення акаунта. У застосунку підписка створюється в `useEffect` всередині `AuthProvider`; callback записує користувача в стан контексту, а `Redirect` у `_layout.jsx` відкриває потрібну групу екранів. Поточного користувача синхронно можна отримати через `auth.currentUser`.

**2. Як у Cloud Firestore організовано дані (колекції, документи, поля) і якими методами створюють, читають, оновлюють та видаляють документ (setDoc, getDoc, updateDoc, deleteDoc)?**

Firestore — документна NoSQL-база. Дані зберігаються в **документах** — наборах пар «поле — значення» (рядок, число, логічне значення, `null`, timestamp, масив, вкладений об'єкт, посилання). Документи згруповано в **колекції**, а всередині документа можуть бути підколекції. Кожен документ має ідентифікатор і шлях на кшталт `users/jt99WRNUtNOzjERMkh8OxdwLb9xJ`. Схеми немає: структуру задає застосунок, а перевіряють правила безпеки. У цій роботі колекція `users` містить по одному документу на користувача з ID, що дорівнює `uid`.

Посилання на документ створюється функцією `doc(db, "users", uid)`. Методи з `firebase/firestore`:

| Дія | Метод | Поведінка |
|---|---|---|
| Створення / перезапис | `setDoc(ref, data)` | Записує документ повністю; з `{ merge: true }` — лише передані поля |
| Читання | `getDoc(ref)` | Повертає snapshot: `snapshot.exists()` і `snapshot.data()` |
| Оновлення | `updateDoc(ref, data)` | Змінює лише вказані поля; якщо документа немає — помилка `not-found` |
| Видалення | `deleteDoc(ref)` | Видаляє документ (підколекції залишаються) |

Для документів з автоматичним ID є `addDoc(collection(db, "..."), data)`, для вибірок — `getDocs(query(...))`, для оновлень у реальному часі — `onSnapshot(ref, callback)`. `serverTimestamp()` підставляє час сервера в поля `createdAt` і `updatedAt`.

**3. Як написати правило Firestore Security Rules, щоб користувач міг читати й змінювати лише свій документ users/{uid}? Чому перевірки лише в клієнтському коді недостатньо?**

Правило порівнює ID документа зі шляху з `uid` автентифікованого користувача з `request.auth`:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

`{userId}` — змінна, у яку потрапляє ID документа зі шляху запиту; `request.auth` дорівнює `null` для неавторизованого запиту. Доступ, не дозволений явно, заборонено. У проєкті правило розширено: `write` розділено на `create`/`update` і `delete`, а для запису додано перевірку даних через `request.resource.data` — дозволений набір полів, типи, довжина рядків і діапазон віку.

Перевірки тільки в клієнті недостатньо, бо клієнт повністю під контролем користувача. Конфігурація Firebase (`apiKey`, `projectId`) публічна — вона є в кожній збірці застосунку, тому будь-хто може звернутися до Firestore напряму: через REST API, власний скрипт чи змінену версію застосунку, оминаючи всі перевірки в коді. Правила виконуються на серверах Google для кожного запиту, і обійти їх з боку клієнта неможливо. Клієнтська перевірка корисна для зручності — швидко показати помилку й не надсилати свідомо неправильний запит, — але захищають дані саме Security Rules. Це підтверджує тест вище: запит до чужого документа з дійсним токеном повертає `403 PERMISSION_DENIED`.
