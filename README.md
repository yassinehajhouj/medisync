# MediSync

A clinic / healthcare management platform with role-based access for **Patients**, **Doctors**,
**Secretaries**, and **Admins**. The system is a monorepo of three independently runnable apps
that share one REST API and JWT auth model.

```
medisync/
├── medisync-backend/    # Spring Boot REST API (Java 17) + MySQL  — the source of truth
├── medisync-frontend/   # Angular 21 web app (medisync-web)
└── medisync-mobile/     # React Native + Expo mobile app (iOS / Android)
```

## Architecture at a glance

```
                ┌─────────────────────┐      ┌─────────────────────┐
                │  medisync-frontend  │      │   medisync-mobile   │
                │   (Angular, web)    │      │  (Expo, iOS/Android)│
                └──────────┬──────────┘      └──────────┬──────────┘
                           │  HTTPS + JWT (Bearer)       │
                           └───────────────┬─────────────┘
                                           ▼
                              ┌───────────────────────────┐
                              │      medisync-backend      │
                              │  Spring Boot REST API :8080 │
                              │  JWT auth · role guards     │
                              └──────────────┬──────────────┘
                                             ▼
                                     ┌───────────────┐
                                     │     MySQL     │
                                     └───────────────┘
```

Both clients authenticate against `POST /api/auth/login`, receive a JWT, and send it as
`Authorization: Bearer <token>` on every subsequent call. The backend enforces role-based
authorization on protected routes.

## Projects

| App | Stack | Run | Docs |
|-----|-------|-----|------|
| **Backend** | Spring Boot, Java 17, MySQL, JWT | `cd medisync-backend/backend && ./mvnw spring-boot:run` | [README](medisync-backend/README.md) |
| **Web** | Angular 21 | `cd medisync-frontend && npm install && ng serve` | [README](medisync-frontend/README.md) |
| **Mobile** | React Native, Expo SDK 56 | `cd medisync-mobile && npm install && npm start` | [README](medisync-mobile/README.md) |

## Quick start

1. **Database** — start MySQL and set the backend's DB password via the `MYSQL_PASSWORD`
   environment variable (the committed `application.yml` defaults to an empty password and
   intentionally contains **no** secrets).
2. **Backend** — `cd medisync-backend/backend && ./mvnw spring-boot:run` (serves on `:8080`,
   auto-creates the schema, and seeds demo accounts).
3. **Web** — `cd medisync-frontend && npm install && ng serve` → http://localhost:4200
4. **Mobile** — `cd medisync-mobile && npm install && npm start`, then scan the QR with Expo Go.
   Point the app at your backend in `medisync-mobile/src/api/client.ts` (see its README for the
   recommended HTTPS-tunnel setup for physical devices).

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@medisync.local` | `Admin@1234` |
| Doctor | `doctor@medisync.local` | `Doctor@1234` |
| Patient | `patient@medisync.local` | `Patient@1234` |
| Secretary | `secretary@medisync.local` | `Secret@1234` |

## Configuration & secrets

- **No real secrets are committed.** The backend reads its DB password from `MYSQL_PASSWORD`
  (empty by default) and ships a placeholder development JWT secret — override both via
  environment variables for any real deployment.
- CORS allowed origins for the web app are configured in
  `medisync-backend/backend/src/main/resources/application.yml`.
