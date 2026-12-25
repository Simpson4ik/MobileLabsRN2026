# Лабораторна робота №7

**Тема:** Хмарна інфраструктура мобільних застосунків: Supabase та Postgres.

**Студент:** Волошин Олександр Олександрович, ІПЗ-24-5

## Опис проєкту

Прототип інтернет-магазину техніки «TechShop» на React Native (Expo SDK 58, Expo Router) з бекендом на Supabase. Покупець реєструється, переглядає каталог із фото, шукає й фільтрує товари, додає їх у кошик, оформлює замовлення і бачить історію своїх замовлень. Дані зберігаються в Postgres, доступ до них обмежують політики Row Level Security. Проєкт створено командою `npx create-expo-app@latest`, демонстраційний код прибрано через `npm run reset-project`, бібліотеки встановлено через `npx expo install @supabase/supabase-js expo-sqlite`.

| Екран | Файл | Що реалізовано |
|---|---|---|
| **Вхід** | `app/login.jsx` | Email і пароль, перевірка полів, повідомлення про невірні дані |
| **Реєстрація** | `app/register.jsx` | Ім'я, email, пароль і підтвердження; ім'я передається в `options.data` |
| **Каталог** | `app/(tabs)/index.jsx` | Сітка у дві колонки, пошук, категорії, фільтри, сортування, підвантаження по 10 товарів |
| **Товар** | `app/product/[id].jsx` | Один запис через `single()`, вибір кількості, «Додати в кошик» |
| **Кошик** | `app/(tabs)/cart.jsx` | Зміна кількості, видалення, підсумкова сума |
| **Оформлення** | `app/checkout.jsx` | Обов'язкові телефон і адреса, `insert()` у `orders`, очищення кошика після успіху |
| **Замовлення** | `app/(tabs)/orders.jsx` | Власні замовлення, новіші зверху: склад, сума, статус |
| **Профіль** | `app/(tabs)/profile.jsx` | Ім'я, телефон, email, вихід |
| **Редагування профілю** | `app/edit-profile.jsx` | Зміна імені й телефону через `update()` |
| **Зміна пароля** | `app/change-password.jsx` | `updateUser({ password })` |

### Підключення та авторизація

Єдиний клієнт на весь застосунок створюється в `lib/supabase.ts`. Сесія зберігається в `localStorage`, який надає `expo-sqlite/localStorage/install`, тому після перезапуску входити повторно не потрібно. Токен оновлюється лише поки застосунок на екрані: `startAutoRefresh()` і `stopAutoRefresh()` викликаються за подіями `AppState`.

`context/AuthContext.jsx` підписується на `onAuthStateChange()` і тримає поточну сесію. Екрани магазину доступні лише після входу — у `app/_layout.jsx` їх огорнуто в `Stack.Protected`:

```jsx
<Stack.Protected guard={Boolean(session)}>
  <Stack.Screen name="(tabs)" />
  <Stack.Screen name="product/[id]" />
  ...
</Stack.Protected>
<Stack.Protected guard={!session}>
  <Stack.Screen name="login" />
  <Stack.Screen name="register" />
</Stack.Protected>
```

| Операція | API Supabase |
|---|---|
| Реєстрація | `auth.signUp({ email, password, options: { data: { username } } })` |
| Вхід / вихід | `auth.signInWithPassword()` / `auth.signOut()` |
| Зміна пароля | `auth.updateUser({ password })` |
| Каталог | `select()` + `ilike()`, `in()`, `gte()`, `lte()`, `eq()`, `order()`, `range()` |
| Товар, профіль | `select().eq("id", id).single()` |
| Нове замовлення | `insert({ items, total, phone, address })` |
| Історія замовлень | `select().order("created_at", { ascending: false })` |
| Зміна профілю | `update({ username, phone }).eq("id", userId)` |

Кожен запит повертає `{ data, error }`; екран перевіряє `error` і показує повідомлення українською (`utils/supabaseErrors.js`).

### База даних

Скрипти лежать у папці `supabase/` і виконуються по черзі: `schema.sql` → `policies.sql` → `seed.sql`.

- **profiles** — `id` (посилання на `auth.users`), `username`, `phone`. Рядок створює тригер `on_auth_user_created` під час реєстрації.
- **products** — `title`, `description`, `price`, `category`, `image_url`, `in_stock`, `created_at`. У `seed.sql` 28 товарів у 6 категоріях, фото — з `cdn.dummyjson.com`.
- **orders** — `user_id` (за замовчуванням `auth.uid()`), `items` jsonb, `total`, `phone`, `address`, `status` (`new`, `confirmed`, `shipped`, `done`, `cancelled`), `created_at`.

### Політики доступу (RLS)

RLS увімкнено для всіх таблиць. Роль `authenticated` отримує командою `grant` лише потрібні права, роль `anon` — жодних.

| Таблиця | SELECT | INSERT | UPDATE | DELETE |
|---|---|---|---|---|
| `products` | усі, хто увійшов | — | — | — |
| `profiles` | власник | — (тригер) | власник: `username`, `phone` | — |
| `orders` | власник | власник, без `status` і `created_at` | — | — |

```sql
create policy "Users can view their own orders"
on public.orders for select
to authenticated
using ( (select auth.uid()) = user_id );

create policy "Users can create their own orders"
on public.orders for insert
to authenticated
with check ( (select auth.uid()) = user_id );
```

**Чужі замовлення не повертаються.** У базі три замовлення: №1 і №2 належать Олександру, №3 — Олені. Застосунок навмисно не додає фільтр за користувачем: рядки відкидає сама база. Запити виконано через `supabase-js` з publishable key:

```js
// Увійшов Олександр
await supabase.from("orders").select("id, user_id, total");
// 200 [ { id: 1, user_id: "31b1fe08-…", total: 20997 },
//       { id: 2, user_id: "31b1fe08-…", total: 84999 } ]

// Олександр явно просить замовлення Олени
await supabase.from("orders").select("id, user_id, total").eq("user_id", "4135127b-…");
// 200 []

// Увійшла Олена — той самий перший запит
await supabase.from("orders").select("id, user_id, total");
// 200 [ { id: 3, user_id: "4135127b-…", total: 2299 } ]
```

| Інші спроби | Результат |
|---|---|
| Створити замовлення з `user_id` іншого користувача | `403`, `42501 new row violates row-level security policy for table "orders"` |
| Створити замовлення одразу зі статусом `done` | `403`, `42501 permission denied for table orders` |
| Змінити чи видалити своє замовлення | `403`, `42501 permission denied for table orders` |
| Змінити ціну товару | `403`, `42501 permission denied for table products` |
| Змінити чужий профіль | `200 []` — жодного рядка не змінено |
| Прочитати `orders` без входу | `401`, `42501 permission denied for table orders` |

### Каталог, кошик і замовлення

- Пошук спрацьовує через 400 мс після останнього символу. Якщо фільтри змінилися, поки йшов запит, застаріла відповідь ігнорується.
- До сортування додано другий ключ `id`, щоб товари з однаковою ціною не повторювалися на різних сторінках.
- `onEndReached` запитує наступні 10 товарів, лише якщо завантажено менше, ніж `count`.
- Кошик зберігається тільки в `useState` у `CartContext`: повторне додавання збільшує кількість, після зміни акаунта кошик порожній.
- Телефон під час оформлення підставляється з профілю.

### Структура

```
lab7/
├── app/
│   ├── _layout.jsx              # провайдери, Stack.Protected
│   ├── login.jsx, register.jsx
│   ├── (tabs)/                  # index (каталог), cart, orders, profile
│   ├── product/[id].jsx
│   ├── checkout.jsx
│   ├── edit-profile.jsx
│   └── change-password.jsx
├── components/                  # ProductCard, FilterModal, OrderCard, QuantityStepper, ...
├── context/                     # AuthContext, CartContext
├── hooks/                       # useProducts, useProfile, useDebouncedValue
├── services/                    # запити до products, orders, profiles
├── lib/supabase.ts              # createClient()
├── utils/                       # помилки Supabase, валідація, форматування
├── constants/                   # тема, категорії, статуси
└── supabase/
    ├── schema.sql               # таблиці й тригер
    ├── policies.sql             # grant і політики RLS
    └── seed.sql                 # 28 товарів
```

## Інструкція з запуску

### Що потрібно встановити

- [Node.js](https://nodejs.org/) версії 20 або новіше;
- [Git](https://git-scm.com/);
- [Android Studio](https://developer.android.com/studio) зі створеним віртуальним пристроєм: **Device Manager → Create Virtual Device**.

### Налаштування Supabase

1. Створіть проєкт у [Supabase Dashboard](https://supabase.com/dashboard). У розділі **Data access** залиште **Enable Data API**, зніміть **Grant API access to new tables automatically** і увімкніть **Enable RLS on new tables automatically**.
2. **Authentication → Sign In / Providers → Email** — вимкніть **Confirm email**.
3. У **SQL Editor** по черзі виконайте вміст файлів `supabase/schema.sql`, `supabase/policies.sql`, `supabase/seed.sql`.
4. **Project Settings → API Keys** — скопіюйте Project URL і publishable key. Secret key застосунку не потрібен.

### Запуск

1. Клонуйте репозиторій і перейдіть у папку лабораторної:

   ```bash
   git clone https://github.com/Simpson4ik/MobileLabsRN2026.git
   cd MobileLabsRN2026/lab7
   ```

2. Встановіть залежності:

   ```bash
   npm install
   ```

3. Створіть у папці `lab7` файл `.env.local` (він не потрапляє в репозиторій):

   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

4. Запустіть емулятор в Android Studio (**Device Manager → ▶**).

5. Запустіть застосунок:

   ```bash
   npx expo start --android
   ```

   Після зміни `.env.local` запускайте з очищенням кешу: `npx expo start --clear`. Якщо телефон і комп'ютер у різних мережах — `npx expo start --tunnel`.

Якщо з'являється помилка `Cannot find native module 'ExpoSQLite'`, оновіть Expo Go: у версії 58.0.5 вона виникала, у 58.0.6 — ні.

### Запуск з локальним Supabase (необов'язково)

Застосунок можна перевірити без хмарного проєкту, потрібен лише Docker. У будь-якій окремій папці виконайте:

```bash
npx supabase init
npx supabase start
```

Далі виконайте три SQL-скрипти в SQL Editor локальної Studio (`http://127.0.0.1:54323`), а в `.env.local` вкажіть `http://127.0.0.1:54321` і publishable key з виводу `npx supabase status`. Щоб емулятор Android бачив цю адресу, виконайте `adb reverse tcp:54321 tcp:54321`.

Саме на такому локальному стеку зроблено скріншоти й перевірено політики RLS.

## Скріншоти

| Вхід з невірним паролем | Реєстрація (валідація) | Каталог |
|:---:|:---:|:---:|
| <img src="screenshots/login-error.png" width="200" alt="Вхід з невірним паролем"> | <img src="screenshots/register-validation.png" width="200" alt="Реєстрація"> | <img src="screenshots/catalog.png" width="200" alt="Каталог"> |

| Фільтри | Категорії, ціна, сортування | Пошук за назвою |
|:---:|:---:|:---:|
| <img src="screenshots/filters.png" width="200" alt="Фільтри"> | <img src="screenshots/catalog-filtered.png" width="200" alt="Відфільтрований каталог"> | <img src="screenshots/search.png" width="200" alt="Пошук"> |

| Підвантаження під час прокручування | Товар | Немає в наявності |
|:---:|:---:|:---:|
| <img src="screenshots/catalog-more.png" width="200" alt="Підвантаження"> | <img src="screenshots/product.png" width="200" alt="Товар"> | <img src="screenshots/product-out-of-stock.png" width="200" alt="Немає в наявності"> |

| Кошик | Обов'язкові поля доставки | Замовлення оформлено |
|:---:|:---:|:---:|
| <img src="screenshots/cart.png" width="200" alt="Кошик"> | <img src="screenshots/checkout-validation.png" width="200" alt="Оформлення"> | <img src="screenshots/order-created.png" width="200" alt="Замовлення оформлено"> |

| Історія замовлень | Профіль | Редагування профілю |
|:---:|:---:|:---:|
| <img src="screenshots/orders.png" width="200" alt="Історія замовлень"> | <img src="screenshots/profile.png" width="200" alt="Профіль"> | <img src="screenshots/edit-profile.png" width="200" alt="Редагування профілю"> |

| Пароль змінено | Вихід | Помилка мережі |
|:---:|:---:|:---:|
| <img src="screenshots/password-changed.png" width="200" alt="Пароль змінено"> | <img src="screenshots/logout.png" width="200" alt="Вихід"> | <img src="screenshots/network-error.png" width="200" alt="Помилка мережі"> |

Таблиця `products` у Table Editor:

<img src="screenshots/studio-products.png" width="700" alt="Таблиця products">

Політики RLS (Database → Policies):

<img src="screenshots/studio-policies.png" width="700" alt="Політики RLS">

## Висновки

Під час роботи я підключив до Expo-застосунку Supabase — платформу, що поєднує базу Postgres, автоматичний REST API та авторизацію. Схему бази, права й тестові дані описано в трьох SQL-скриптах, тож їх можна відтворити в новому проєкті. Профіль покупця створює тригер, замовлення прив'язуються до користувача через `default auth.uid()`, а коректність даних додатково перевіряють обмеження `check`. Каталог будує запит із фільтрів `supabase-js` і підвантажує товари частинами через `range()`.

Головне, що показала робота, — доступ до даних контролює база, а не застосунок. Запит історії замовлень не містить фільтра за користувачем, проте кожен покупець отримує лише свої рядки, а спроба створити замовлення від чужого імені завершується помилкою `42501`. Права (`grant`) і політики RLS працюють разом: `grant` визначає, які операції й стовпці взагалі доступні ролі, а політика — які саме рядки.

### Відповіді на контрольні запитання

**1. Чим відрізняються publishable key і secret key у Supabase? Чому безпеку даних забезпечують політики RLS, а не перевірки в коді застосунку?**

| | Publishable key | Secret key |
|---|---|---|
| Де використовують | Мобільний застосунок, браузер | Лише сервер, фонові задачі |
| Роль у Postgres | `anon`, після входу — `authenticated` | `service_role` |
| RLS | Діє | Обходить |
| Чи можна публікувати | Так | Ні: ключ дає повний доступ до даних |

Publishable key лише вказує, до якого проєкту звертається клієнт, і не є секретом: його можна дістати з будь-якої збірки застосунку. Тому будь-хто може надіслати запит до API напряму, без нашого коду, і перевірки в застосунку його не зупинять. Політики RLS виконує Postgres для кожного запиту, хоч би звідки він прийшов, а користувача визначає за підписаним JWT, який неможливо підробити. Перевірки в застосунку потрібні для зручності: швидко підказати про помилку й не надсилати зайвий запит.

**2. У чому відмінність між умовами using і with check у політиці RLS? Які з них потрібні для SELECT, INSERT, UPDATE і DELETE?**

`using` перевіряє рядки, які **вже є** в таблиці: невідповідні стають для запиту невидимими, помилки при цьому немає. `with check` перевіряє **новий вміст** рядка перед записом: якщо умова не виконується, база повертає помилку.

| Команда | `using` | `with check` | Що перевіряється |
|---|:---:|:---:|---|
| SELECT | так | — | які рядки можна прочитати |
| INSERT | — | так | який рядок можна додати |
| UPDATE | так | так | які рядки можна змінити і якими вони стануть |
| DELETE | так | — | які рядки можна видалити |

Якщо для UPDATE не вказати `with check`, Postgres застосує умову з `using` і до нового вмісту рядка. Це видно й у тестах вище: зміна чужого профілю повернула порожній результат (спрацював `using`), а вставка замовлення з чужим `user_id` — помилку (спрацював `with check`).

**3. Чому склад замовлення зберігається копією в items jsonb, а не посиланнями на рядки products? Що змінилося б в історії замовлень після зміни ціни товару?**

Замовлення — це запис про подію: що саме, за якою ціною і в якій кількості купили в певний момент. Таблиця `products` описує поточний стан каталогу, який змінюється. Тому в `items` копіюються `product_id`, `title`, `price`, `image_url` і `quantity`.

Якби зберігалися лише посилання, історія показувала б поточні дані каталогу. Наприклад, покупець замовив двоє AirPods по 5 499 ₴. Після підвищення ціни до 5 999 ₴ у старому замовленні відображалося б 2 × 5 999 ₴ — більше, ніж покупець насправді сплатив, і це не збігалося б зі збереженим `total`. Перейменування товару змінило б назву в історії, а видалення залишило б замовлення без позиції або було б заборонене зовнішнім ключем. З копією старі замовлення не змінюються.

Недолік копії — дублювання даних і складніша аналітика за товарами. Альтернатива — окрема таблиця `order_items` з посиланням на товар, але ціну й назву на момент покупки в ній теж довелося б зберігати.
