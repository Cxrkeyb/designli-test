# StockAlerts — Real-time Stock Price Alerts (React Native + NestJS)

Full-stack application that shows stock data in **real time** using the **Finnhub** APIs, with
user login, a live stock list, charts, price alerts, and **Firebase Cloud Messaging** push
notifications when a stock crosses an alert threshold.

> Designli technical test — _React Native + Node Developer_.

---

## ✅ Functional requirements

| # | Requirement | Where |
|---|-------------|-------|
| 1 | Users can log in | `LoginScreen` + `auth` module (JWT) |
| 2 | Form to create a price alert | `CreateAlertScreen` (custom keypad) + `POST /api/alerts` |
| 3 | List of stocks | `StocksScreen` + `GET /api/stocks` (Finnhub) |
| 4 | Graphic of all stocks | **Market heatmap** (treemap) + per-row sparklines + per-stock area chart |
| 5 | FCM notification when price > alert | `AlertEngineService` → `NotificationService` (firebase-admin) → device |
| ⭐ | Extra: Docker for deployment | `docker-compose.yml` + `backend/Dockerfile` (verified working) |

## ✨ Highlights

- **Real-time prices** over a single shared Socket.IO connection (batched updates → no jank).
- **Market heatmap** (treemap sized by market cap, colored by daily change, real company logos).
- **Live sparklines** per row, **area chart** per stock, and a **featured "top mover"** card.
- **Price alerts** with an **atomic trigger** (no double-fire) → **FCM push** + an in-app banner.
- **JWT auth** on REST **and** WebSockets (per-user rooms; no cross-user data leaks).
- **Hexagonal architecture** (domain / application / infrastructure), SOLID, input sanitization.
- **Dark UI**, custom **native Kotlin module** (`AppInfo`), tests, CI, and Docker.

---

## 🏗 Architecture

Monorepo: NestJS backend (**hexagonal**) + React Native (**bare CLI**) app.

```
designli-test/
├── backend/             # NestJS + TypeScript (domain / application / infrastructure)
├── mobile/              # React Native 0.76 (CLI) + TypeScript
├── docker-compose.yml   # Postgres + backend
└── .github/workflows/   # CI (lint, test, build / typecheck)
```

### Real-time data flow

```
Finnhub WS (trades) ─┐
Finnhub REST polling ─┤→ MarketStreamService (RxJS Subject + in-memory history)
DEMO_SIMULATE (sim)  ─┘            │
                       ┌───────────┼───────────────┐
                       ▼           ▼               ▼
                 StocksGateway  AlertEngine    TimeSeries (charts)
                 (Socket.IO     (evaluators →
                  /stocks)      atomic trigger)
                       │           │
                       ▼           ▼
                    Mobile   NotificationService ─► FCM (firebase-admin)
                                   │
                                   ▼
                             AlertsGateway (Socket.IO /alerts, per-user room)
```

**Design decisions**
- Finnhub's *candle* endpoint is premium, so the chart series is built **in memory** from live
  ticks. The list/quotes come from `/quote`; profiles/logos/market-cap from `/stock/profile2`.
- **`DEMO_SIMULATE`** mode generates a small random walk over real prices so the app is "alive"
  for the demo even when the market is closed (clearly documented, off by default).
- **Atomic alert trigger**: `UPDATE ... WHERE status='active'` so an alert fires exactly once even
  with concurrent ticks or multiple instances.
- **WebSocket auth**: both gateways validate the JWT on handshake; `/alerts` joins a per-user room
  and emits only to the owner.

### Tech stack
- **Backend:** NestJS 11, TypeORM + PostgreSQL (migrations), Passport JWT, Socket.IO,
  `firebase-admin`, `ws`, class-validator, Helmet, Throttler, Swagger, Jest.
- **Mobile:** React Native 0.76, React Navigation, TanStack Query, Zustand, React Hook Form + Zod,
  Socket.IO client, `@react-native-firebase/messaging`, `react-native-gifted-charts`,
  `react-native-svg`, lucide icons, custom Kotlin native module.

### Backend conventions (per module)
```
<module>/
├── domain/          pure entities, ports (abstract class), services + *.spec.ts
├── application/     controllers, DTOs (class-validator), gateways (Socket.IO)
└── infrastructure/  TypeORM (orm-entity + repository), mappers, external clients
```
Modules: `auth`, `users`, `stocks`, `alerts` (engine + evaluators), `notifications`. Cross-cutting
in `common/` (exception filter, JWT guard + `@Public()`, pipes, Swagger decorators, logger).

---

## 🚀 Quick start with Docker (recommended)

Brings up PostgreSQL + backend (runs migrations and seeds the demo user automatically):

```bash
FINNHUB_API_KEY=your_key docker compose up --build
```
- API: http://localhost:8000 · Swagger: http://localhost:8000/docs
- Demo user: **demo@designli.co** / **password123**

---

## 🔧 Backend — manual setup

```bash
cd backend
cp .env.example .env          # set your values (see table below)
npm install
# PostgreSQL (or use docker compose):
#   docker run -d --name pg -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=stockalerts -p 5432:5432 postgres:16-alpine
npm run seed                  # applies migrations + creates demo user
npm run start:dev             # http://localhost:8000  (Swagger at /docs)
```
Scripts: `build`, `start:dev`, `test`, `test:cov`, `lint`, `seed`, `migration:run`.

### REST API

| Method | Route | Auth | Description |
|--------|-------|------|-------------|
| POST | `/api/auth/register` | – | Register + JWT |
| POST | `/api/auth/login` | – | Login + JWT |
| GET | `/api/auth/me` | Bearer | Current user |
| GET | `/api/stocks` | Bearer | Watched stocks with quotes |
| GET | `/api/stocks/symbols` | Bearer | Watched symbols |
| GET | `/api/stocks/profiles` | Bearer | Company logo / name / market cap |
| GET | `/api/stocks/:symbol/quote` | Bearer | Single quote |
| GET | `/api/stocks/:symbol/history` | Bearer | In-memory time series (chart) |
| GET | `/api/alerts` | Bearer | User's alerts |
| POST | `/api/alerts` | Bearer | Create alert |
| DELETE | `/api/alerts/:id` | Bearer | Delete alert |
| POST | `/api/device-tokens` | Bearer | Register FCM device token |
| GET | `/health` | – | Health check |

### WebSocket events (Socket.IO, JWT in handshake `auth.token`)
- `/stocks` → `price` `{ symbol, price, timestamp }` (broadcast market data)
- `/alerts` → `alert-triggered` (emitted only to the alert owner's room)

### Environment variables (backend)

| Var | Default | Description |
|-----|---------|-------------|
| `DB_HOST` / `DB_PORT` / `DB_USERNAME` / `DB_PASSWORD` / `DB_DATABASE` | – | PostgreSQL |
| `JWT_SECRET` | – (required) | JWT signing secret |
| `JWT_EXPIRES_IN` | `7d` | Token lifetime |
| `FINNHUB_API_KEY` | – (required) | Finnhub API key |
| `FINNHUB_SYMBOLS` | AAPL,MSFT,… | Watched symbols |
| `FINNHUB_POLL_INTERVAL_MS` | `15000` | REST polling interval |
| `DEMO_SIMULATE` | `false` | Simulate price movement (demo) |
| `DEMO_INTERVAL_MS` | `1500` | Simulation tick interval |
| `FIREBASE_SERVICE_ACCOUNT_PATH` | – | Service account JSON (FCM). If absent → log mode |

---

## 📱 Mobile — setup

Requirements: Node ≥ 18, JDK 17, Android SDK + an emulator/device.

```bash
cd mobile
npm install
# Configure Firebase (below) before building.
npm start                     # Metro
npm run android               # build + install
npm run tsc / npm test        # typecheck / unit tests
npm run build:android         # release APK (cd android && ./gradlew assembleRelease)
```

- The app targets `http://10.0.2.2:8000` (PC host from the Android emulator). For a **physical
  device** (or a distributable APK), change `API_BASE_URL` in `mobile/src/config/env.ts` to your
  machine's LAN IP / backend host and rebuild.

### Firebase Cloud Messaging (required for #5)
1. Create a Firebase project; add an **Android** app with package name `com.stockalertsmobile`.
2. Put `google-services.json` in `mobile/android/app/` (template: `google-services.json.example`).
3. Backend: download a **service account** key, save it as `backend/firebase-service-account.json`,
   and point `FIREBASE_SERVICE_ACCOUNT_PATH` to it. Without it the backend logs pushes instead of
   sending them (handy for local/CI).
4. Use an emulator **with Google Play** for push delivery; accept the notification permission.

### Native module
`AppInfo` (Kotlin, `mobile/android/app/src/main/java/com/stockalertsmobile/appinfo/`) exposes device
info to JS (`NativeModules.AppInfo.getDeviceInfo()`), shown in the login footer.

---

## 📦 Android build (deliverable)
```bash
cd mobile/android && ./gradlew assembleRelease
# → mobile/android/app/build/outputs/apk/release/app-release.apk
```

## 🧪 Testing & CI
- **Backend:** `npm test` — unit tests for services + alert evaluators (incl. the no-double-fire case).
- **Mobile:** `npm test` (RNTL) + `npm run tsc`.
- **CI:** `.github/workflows/ci.yml` runs backend (lint + test + build) and mobile (typecheck + test)
  on every push/PR.

## 🔒 Security notes
- Secrets (`.env`, `firebase-service-account.json`, `google-services.json`) are **git-ignored**.
- Global `ValidationPipe` (`whitelist` + `forbidNonWhitelisted` + `transform`), Helmet, rate limiting,
  bcrypt password hashing, JWT on REST and WebSockets.

## 🔑 Demo credentials
```
email:    demo@designli.co
password: password123
```
