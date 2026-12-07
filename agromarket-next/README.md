# АгроМаркет — Next.js App Router (ЛР11)

Витрина и оптовая заявка «АгроМаркета», перенесённые с React SPA на Next.js (App Router) поверх того же Express API.

**Выполнил: Salimzhan Galymbek. Почта: galym.salimzhan@gmail.com**

## Запуск
1. Запустить `agromarket-api` на порту 3000 (`npm run dev`) и добавить `http://localhost:3001` в его `CORS_ORIGIN` (нужно только клиентской форме входа).
2. `cp .env.local.example .env.local`
3. `npm install`
4. `npm run dev` → http://localhost:3001 (или `npm run build && npm start`)

## Структура маршрутов
```text
app/
├── layout.jsx                 ← шапка (Navbar) + подвал для всех страниц, metadata с шаблоном
├── page.jsx                   ← /              (async Server Component, ISR revalidate: 20)
├── catalog/page.jsx           ← /catalog       (searchParams + Client Island SearchBox)
├── products/[id]/page.jsx     ← /products/1    (generateMetadata, notFound())
├── products/[id]/not-found.jsx
├── order/page.jsx, actions.js ← /order         (Server Action + useActionState)
├── login/page.jsx             ← /login         (клиентская форма входа)
├── api/health/route.js        ← /api/health    (Route Handler, бонус)
├── sitemap.js                 ← /sitemap.xml
├── loading.jsx, error.jsx, not-found.jsx
```

## Карта переноса с React SPA (agromarket-react → agromarket-next)
| Элемент | Было в React + Vite | Стало в Next.js App Router |
|---|---|---|
| Точка входа | `index.html` + `main.jsx` | `app/layout.jsx` |
| Навигация | React Router | папки `app/.../page.jsx` + `<Link>` |
| Загрузка каталога | `useState` + `useEffect` + `fetch` | `async` Server Component + `fetch` |
| Поиск по каталогу | клиентский `useState` | Client Island `SearchBox` + `searchParams` |
| Корзина и вход | клиентские компоненты | Client Components (`'use client'`) |
| Оптовая заявка | `onSubmit` + `fetch` в браузере | Server Action (`'use server'`) + `useActionState` |
| SEO и метаданные | один `<title>` на всё SPA | `metadata` + `generateMetadata` + `sitemap.js` |

## Лабораторная 11 — ответы
- **View Page Source главной страницы:** названия товаров из PostgreSQL есть прямо в HTML (в Vite был пустой `<div id="root">`). В Network нет `fetch /api/products`: запрос выполнил сервер Next.js во время рендера Server Component, браузер получил готовый HTML.
- **Кэширование:** с `cache: 'no-store'` 4 обновления страницы = 4 строки `GET /api/products` в логе Express. С `next: { revalidate: 20 }` за 10 секунд — 0–1 запрос (ответ из кэша); после 25 секунд первое обновление отдаёт старую страницу и запускает фоновое обновление — в логе появляется один запрос (ISR).
- **`/products/999999`:** срабатывает `not-found.jsx`, статус ответа — настоящий HTTP 404.
- **Сервер упал:** при остановленном Express главная показывает `app/error.jsx`, кнопка «Попробовать снова» (`reset()`) перерисовывает страницу после запуска API.
- **`<Link>` vs `<a>`:** `<Link>` делает клиентскую навигацию (в Network только RSC-запрос, без перезагрузки документа и повторной загрузки JS); `<a>` перезагружает страницу целиком.
- **Server Action vs клиентский fetch:** браузер отправляет `POST /order` на Next.js, а уже сервер Next.js обращается к Express — адрес API и логика проверки не попадают в браузер, форма работает даже до загрузки JS, нет ручных `useState` для загрузки/ошибки (их даёт `useActionState`). Клиентский `fetch` лучше, когда нужен ответ API прямо в браузере без перерисовки страницы, для частых интерактивных запросов или при общении с API из нескольких клиентов (мобильное приложение).
- **Зачем проверка `quantity < 10` в `submitOrder`:** атрибут `min={10}` проверяет только браузер; Server Action — это публичный POST-эндпоинт, его можно вызвать в обход формы.
- **Клиентские компоненты:** `Navbar` (`usePathname`), `SearchBox` (`useState`, `useRouter`), `AddToCartButton` (`onClick`, `localStorage`), `LoginForm` (форма, `localStorage`), `OrderForm` (`useActionState`), `error.jsx` (обработка ошибок и `reset` работают в браузере). Им нужны события, состояние или браузерные API — на сервере их нет.
- **Использовал(а) ли ИИ и для чего:** _заполнить честно._
