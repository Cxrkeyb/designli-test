# Backend — StockAlerts API (NestJS, hexagonal)

NestJS API with a hexagonal architecture: JWT login, real-time stock data (Finnhub), price alerts,
and push notifications (Firebase Cloud Messaging).

See the **full documentation** (architecture, setup, Docker, Firebase, endpoints, env vars) in the
[root README](../README.md).

## Quick setup

```bash
cp .env.example .env
npm install
npm run seed        # migrations + demo user (demo@designli.co / password123)
npm run start:dev   # http://localhost:8000  ·  Swagger at /docs
```

## Structure (per module)

```
src/<module>/
├── domain/          pure entities, ports (abstract class), services + *.spec.ts
├── application/     controllers, DTOs (class-validator), gateways (Socket.IO)
└── infrastructure/  TypeORM persistence (orm-entity + repository), mappers, external clients
```

Modules: `auth`, `users`, `stocks` (Finnhub REST + WS + demo simulator), `alerts` (engine +
evaluators, atomic trigger), `notifications` (FCM). Cross-cutting code in `common/` (exception
filter, JWT guard + `@Public()`, validation pipe, Swagger decorators, logger).

## Scripts

`build` · `start:dev` · `test` · `test:cov` · `lint` · `seed` · `migration:run`
