# АгроМаркет — клиент (React + Vite)

![CI](https://github.com/ЛОГИН/agromarket-react/actions/workflows/ci.yml/badge.svg)

Интернет-магазин фермерских продуктов «АгроМаркет»: каталог, корзина, заказы, отзывы, кабинет фермера и панель администратора.
Сервер — в репозитории `agromarket-api`.

**Выполнил: Salimzhan Galymbek. Почта: galym.salimzhan@gmail.com**

- Сайт (Vercel): https://agromarket-ЛОГИН.vercel.app
- API (Render): https://agromarket-api-ЛОГИН.onrender.com/api/health

## Структура репозитория

```text
agromarket-react/                 # корень репозитория
├── index.html, style.css, script.js   # ЛР2: статическая витрина (DOM + fetch к json-server)
├── lab01-vizitka/                # ЛР1: мини-визитка разработчика (HTML, CSS, JS)
├── back/                         # ЛР2: json-server (db.json) для статической витрины
├── agromarket-react/             # ЛР3–ЛР14: основное React-приложение (Vite) — его деплоим на Vercel
│   ├── src/
│   │   ├── main.jsx              # BrowserRouter → AuthProvider → CartProvider → App
│   │   ├── App.jsx               # Header, маршруты, Footer
│   │   ├── api.js                # apiFetch: адрес из VITE_API_URL, токен, ошибки API
│   │   ├── context/              # AuthContext (вход), CartContext (корзина в localStorage)
│   │   ├── components/           # ProductCard, Header, ProductReviews, FarmerReviews,
│   │   │                         # FarmerProfileForm, Rating, Stars, RequireAuth ...
│   │   ├── pages/                # Catalog, Product, Farmers, FarmerProfile, Login, Register,
│   │   │                         # Cart, Orders, Farmer, IncomingOrders, Admin, NotFound
│   │   ├── test/                 # setup, MSW (handlers, server), renderWithProviders
│   │   └── e2e/                  # Playwright: catalog, farmers (@smoke), auth, farmer, order, reviews
│   ├── playwright.config.js, vite.config.js, eslint.config.js
│   └── vercel.json               # SPA: любые пути → index.html
├── agromarket-next/              # ЛР11: перенос витрины на Next.js App Router (отдельный проект)
└── .github/workflows/            # CI (working-directory: agromarket-react) и E2E smoke
```

## Запуск

```bash
cd agromarket-react
npm install
npm run dev        # http://localhost:5173, API — из .env.development (VITE_API_URL)
```

Нужен запущенный `agromarket-api` на `http://localhost:3000` (`npm run dev` в его папке).
`VITE_API_URL` — публичный адрес API (подставляется в бандл), секретов в `VITE_`-переменных быть не может.
Принимаются оба варианта: `https://host` и `https://host/api`.

ЛР2 (статическая витрина): `cd back && npm install && npm start` (json-server на :3001), затем открыть `index.html` из корня через Live Server.
## Маршруты

| Путь | Страница | Доступ |
|---|---|---|
| `/` | каталог, поиск, доставка, оптовая заявка | все |
| `/products/:id` | товар, рейтинг, отзывы, ссылка на фермера | все (отзыв — купившим) |
| `/farmers` | список фермеров: регион, число товаров, рейтинг | все |
| `/farmers/:id?category=` | профиль фермера, товары по категориям, отзывы о фермере; свой профиль фермер редактирует здесь же | все (отзыв — покупателю товаров фермера) |
| `/login`, `/register` | вход и регистрация | все |
| `/cart` | корзина и оформление заказа | все (оформить — после входа) |
| `/orders` | мои заказы, отмена нового | вошедшие |
| `/farmer` | мои товары: добавить, остаток, удалить | фермер, админ |
| `/farmer/orders` | заказы на мои товары | фермер, админ |
| `/admin` | оптовые заявки и роли пользователей | админ |

## Тесты

Все команды — в папке `agromarket-react`.

- `npm test` / `npm run test:run` — компонентные тесты (Vitest + React Testing Library + MSW)
- `npm run coverage` — покрытие
- `npm run e2e` — E2E (Playwright), нужен запущенный локальный API с базой для разработки
- `BASE_URL=https://... npm run e2e:smoke` — smoke против продакшена (только чтение)
- Данные фермера для E2E: `cp .env.e2e.example .env.e2e` → `set -a; source .env.e2e; set +a; npm run e2e`
  (PowerShell: `Get-Content .env.e2e | % { $k,$v = $_ -split '=',2; Set-Item "env:$k" $v }; npm run e2e`)

### Пирамида тестов

| Уровень | Что проверяет | Кол-во тестов | Время прогона |
|---|---|---|---|
| Сервер: Supertest (ЛР8, ЛР13, ЛР14) | эндпоинты, права, транзакции, гонка | 90 | ~10–20 с |
| Клиент: компонентные (Vitest + RTL + MSW) | компоненты и страницы на подменённом API | 64 | ~10 с |
| E2E: Playwright (локально) | сценарии пользователя в браузере | 14 | ~30–60 с |
| Smoke: Playwright (продакшен) | сайт жив, каталог, фермеры и страницы открываются | 5 | ~10–90 с |

Время — ориентир; точные значения — из вывода `npm run test:run` и `npm run e2e` на вашем компьютере.

## CI
`.github/workflows/ci.yml` — на каждый PR и push в `main` (в папке `agromarket-react`): `npm ci` → `lint` → `test:run` → `build`.
`.github/workflows/e2e-smoke.yml` — smoke против продакшена: по кнопке, ежедневно и после каждого деплоя Vercel.
Ветка `main` защищена: Settings → Branches → Require status checks to pass → `test`.

---

## Лабораторная 3 — ответы
- **Зачем пустой массив `[]` в useEffect:** эффект выполняется один раз — при первом появлении компонента. Без массива запрос повторялся бы после каждой перерисовки (а `setProducts` вызывает перерисовку — бесконечный цикл запросов).
- **Что такое props:** объект с данными, который родитель передаёт компоненту (`<ProductCard product={p} />`); компонент их только читает.
- **Controlled input:** значение поля хранится в state React (`value={searchTerm}` + `onChange`), React решает, что показать в поле; у обычного input значение живёт только в DOM.
- **Поднятие состояния вверх:** общие данные (счётчик корзины) живут в общем родителе; сейчас — в `CartContext`, доступном шапке, карточкам и странице корзины.

## Лабораторная 4 — вёрстка

### Box model карточки (часть 1)
- content: 186 px, padding: 16 px, border: 1 px, margin: 0 (ширина колонки сетки 220 px).
- без `box-sizing: border-box` итоговая ширина = width + 2·padding + 2·border = 220 px; с `border-box` padding и border входят в `width`, карточка не вылезает за колонку.
- в «div-супе» по дереву нельзя было понять, где шапка, каталог и подвал; теперь это `header`, `main`, `section`, `aside`, `footer`.

### repeat(4, 1fr) на узком экране (часть 4)
На ~500 px четыре колонки сжимаются до ~100 px: картинки и названия ломаются, кнопки не помещаются.

### auto-fit vs auto-fill (часть 4)
`auto-fit` схлопывает пустые колонки — 1–2 найденные карточки растягиваются на всю ширину; `auto-fill` оставляет пустые колонки — карточки остаются узкими. Выбран `auto-fit`.

### Адаптивность (часть 5)
| Ширина | Колонок | Где «Доставка» | Шапка |
|--------|---------|----------------|-------|
| 375    | 1       | под каталогом  | столбик |
| 768    | 3       | под каталогом  | ряд |
| 1280   | 3–4     | справа         | ряд |

## Лабораторная 10 — ответы
- **Компонентные тесты:** `ProductCard`, корзина, `LoginPage`, `RegisterPage`, `CatalogPage`, `CartPage`, `OrdersPage`, `ProductPage`, `ProductReviews`, `AddProductForm`, `ContactForm`.
- **Найденные тестами дефекты:** у полей не было `<label htmlFor>`; у каталога не было состояний загрузки и ошибки; в корзине числовое поле удаляло товар при стирании количества — заменено кнопками «−»/«+».
- **Почему E2E не на каждый PR:** в продакшене ещё старая версия, тест проверял бы не код PR; E2E медленные и пишут в базу — запускаем локально, по расписанию и после деплоя (smoke).
- **e2e-пользователи в базе:** каждый прогон создаёт пользователя `e2e…@test.kz` — база засоряется; полные E2E запускаем только на локальной базе или отдельной ветке Neon, на продакшен — только `@smoke`.

## Лабораторная 12 — ответы
- **Почему MSW, а не vi.mock(fetch):** MSW перехватывает запрос на уровне сети, код компонента и `api.js` не меняются; обработчики описаны как маршруты (`http.get('*/api/products')`), удобно, когда запросов в компоненте несколько, и одни и те же моки работают в любом тесте.
- **Почему полные E2E нельзя запускать на продакшене, а smoke — можно:** полные E2E создают пользователей, заказы, товары; smoke только читает (главная, товар, корзина).
- **Трейс упавшего теста:** `npx playwright show-report` → трейс показывает каждый шаг, снимок DOM, сеть и консоль на момент падения — видно, какой локатор не нашёлся и что было на экране.
- **Цена -500 в E2E:** ошибку показывает браузер (`min="1"`), запрос не уходит. Обе проверки нужны: браузерная — для удобства, серверная (zod) — для защиты от запросов в обход формы (её проверяет компонентный тест с `fireEvent.submit`).
- **Тест входа получил 429:** сработал rate limit из API; перезапуск API сбрасывает счётчик, auth-тесты не гоняем в цикле.

## Лабораторная 13–14 — клиентская часть
- Корзина — `CartContext` + `localStorage`; на сервер отправляются только `productId` и `quantity`, сумму считает сервер.
- «Мои заказы» (`/orders`): загрузка, пусто, ошибка, отмена нового заказа, сообщение `?created=42`.
- «Заказы на мои товары» (`/farmer/orders`) — только для фермера/админа; ссылка покупателю не показывается.
- Фермеры: `/farmers` (загрузка, пусто, ошибка) и `/farmers/:id` — профиль, фильтр по категории через `?category=`, отзывы о фермере (форма только покупателю, ошибки 403/400 в `role="alert"`, кнопка блокируется на время отправки), форма «Мой профиль» только на своей странице фермера.
- Отзывы (итоговый проект): `ProductReviews` на странице товара — список, форма только вошедшим, ошибки сервера (403/409/400) в `role="alert"`, рейтинг в карточках каталога.

**Использовал(а) ли ИИ и для чего:** _заполнить честно (требование силлабуса)._
