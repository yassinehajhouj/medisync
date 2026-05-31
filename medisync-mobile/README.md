# MediSync Mobile

The cross-platform mobile client for the **MediSync** clinic-management platform, built with
**React Native + Expo**. It talks to the same Spring Boot REST API as the Angular web app
([`../medisync-frontend`](../medisync-frontend)) and ships role-aware experiences for
**Patients**, **Doctors**, and **Secretaries**.

> Part of the [MediSync monorepo](../README.md): `medisync-backend` (API) · `medisync-frontend` (web) · **`medisync-mobile` (this app)**.

---

## Features

| Role | What they can do in the app |
|------|------------------------------|
| **Patient** | Browse / search doctors, view available slots, book appointments, track appointment status, read their medical records & prescriptions, manage profile. |
| **Doctor** | View their schedule, confirm or cancel requested appointments, browse the doctors directory, manage profile. |
| **Secretary** | View **all** appointments, filter by status, search by patient/doctor, confirm or cancel requests, browse directory. |
| **All** | JWT-based sign in, self-registration (Patient / Doctor / Secretary), persistent session, sign out. |

The UI is built entirely with React Native primitives + a shared design-token system
([`src/theme.ts`](src/theme.ts)) — **no external UI/icon libraries**, so it installs fast and
runs anywhere Expo runs.

---

## Tech stack

- **Expo SDK 56** (`expo ^56.0.8`) — managed workflow
- **React Native 0.85** / **React 19**
- **TypeScript** (`~6.0.3`)
- **React Navigation v7** — native-stack + bottom-tabs, with role-based routing
- **Axios** — REST client with a JWT request interceptor
- **AsyncStorage** — token & user session persistence

---

## Prerequisites

- **Node.js 18+** and npm
- The **MediSync backend** running and reachable (see [`../medisync-backend`](../medisync-backend))
- A phone with the **Expo Go** app, or an Android/iOS emulator
- (Recommended for physical devices) a way to expose the backend over HTTPS — e.g.
  [`cloudflared`](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/)
  quick tunnels. See [Connecting to the backend](#connecting-to-the-backend).

---

## Getting started

```bash
cd medisync-mobile
npm install
npm start          # starts the Expo dev server + QR code
```

Then:

- **Physical phone** — open **Expo Go** and scan the QR code from the terminal.
- **Android emulator** — press `a` in the Expo CLI (or `npm run android`).
- **iOS simulator** (macOS) — press `i` (or `npm run ios`).

---

## Connecting to the backend

The API base URL lives in **[`src/api/client.ts`](src/api/client.ts)**:

```ts
const BASE_URL = 'https://<your-tunnel>.trycloudflare.com/api';
```

Pick whichever option matches how you run the app:

### Option A — HTTPS tunnel (recommended, works on any network)
A real phone usually can't reach `localhost` on your dev machine, and Android blocks plain
HTTP by default. An HTTPS tunnel solves both at once:

```bash
# from the repo root, with the backend running on :8080
cloudflared tunnel --url http://localhost:8080
```

Copy the printed `https://*.trycloudflare.com` URL into `BASE_URL` (keep the trailing `/api`)
and reload the app. **The tunnel URL changes every restart**, so update `client.ts` whenever
you start a new tunnel.

### Option B — Same Wi-Fi LAN IP
If the phone and dev machine are on the same network (no client isolation), point at your
machine's LAN IP:

```ts
const BASE_URL = 'http://192.168.1.X:8080/api';
```

> Android note: cleartext `http://` to a LAN IP works in Expo Go, but a production build needs
> an `expo-build-properties` cleartext config or HTTPS. The tunnel avoids this entirely.

---

## Demo accounts

Seeded by the backend's `DataSeeder` (passwords meet the API's strength policy: 8+ chars,
1 uppercase, 1 number, 1 special character):

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@medisync.local` | `Admin@1234` |
| Doctor | `doctor@medisync.local` | `Doctor@1234` |
| Patient | `patient@medisync.local` | `Patient@1234` |
| Secretary | `secretary@medisync.local` | `Secret@1234` |

> You can also self-register any role from the **Register** screen.
> ⚠️ A self-registered **Doctor** can sign in, but won't appear in the bookable doctors list
> until a clinic admin creates a `DoctorProfile` for that account (there's no patient-facing
> endpoint to create one).

---

## Project structure

```
medisync-mobile/
├── App.tsx                 # Root component (AuthProvider + AppNavigator)
├── index.ts                # Expo entry point
├── app.json                # Expo app config
├── src/
│   ├── theme.ts            # Design tokens: colors, spacing, radius, shadow, status meta
│   ├── api/
│   │   ├── client.ts       # Axios instance + JWT interceptor + BASE_URL  ← edit this
│   │   ├── auth.ts         # login / register
│   │   ├── doctors.ts      # doctor search
│   │   ├── appointments.ts # appointment CRUD + availability + status
│   │   └── medicalRecords.ts
│   ├── context/AuthContext.tsx   # session state, persisted to AsyncStorage
│   ├── navigation/AppNavigator.tsx  # role-based stacks/tabs
│   ├── types/index.ts      # shared TS types mirroring backend DTOs
│   └── screens/
│       ├── auth/           # Login, Register (with role picker)
│       ├── patient/        # Appointments, BookAppointment, MedicalRecords
│       ├── doctor/         # DoctorAppointments (schedule)
│       ├── secretary/      # SecretaryAppointments
│       ├── DoctorSearchScreen.tsx   # shared
│       └── ProfileScreen.tsx        # shared
└── assets/                 # icons & splash
```

## API endpoints used

All requests are prefixed with the `BASE_URL` (`.../api`) and carry `Authorization: Bearer <jwt>`
once signed in.

| Area | Method & path |
|------|----------------|
| Auth | `POST /auth/login`, `POST /auth/register` |
| Doctors | `GET /doctors?q=<query>` |
| Appointments | `GET /appointments/me`, `GET /appointments/doctor/me`, `GET /appointments/secretary` |
| Availability | `GET /appointments/availability?doctorId=&date=` |
| Booking | `POST /appointments`, `PATCH /appointments/{id}/status` |
| Medical records | `GET /medical-records/me`, `GET /medical-records/doctor/patients`, `POST /medical-records` |

---

## Troubleshooting

| Symptom | Likely cause / fix |
|---------|--------------------|
| **"Cannot reach server"** alert | `BASE_URL` is wrong or the tunnel restarted. Update `src/api/client.ts`. |
| Login says **"Invalid email or password"** | Use a seeded account above (note the `.local` domain), or register a new one. |
| Data never loads on a real phone | Phone can't reach `localhost`/LAN — use the HTTPS tunnel (Option A). |
| Android blocks the request | Plain HTTP is blocked; use HTTPS via the tunnel. |
| Registration rejected | Password must be 8+ chars with 1 uppercase, 1 number, 1 special char (e.g. `Test@1234`). |

---

## Scripts

```bash
npm start          # Expo dev server
npm run android    # open on Android device/emulator
npm run ios        # open on iOS simulator (macOS)
npm run web        # run in the browser
npx tsc --noEmit   # type-check
```
