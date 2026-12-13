# SkillConnect — talent marketplace

Full-stack MVP with three apps sharing one Express REST API + Socket.IO + PostgreSQL/Prisma backend:

- `backend/` — Express API, JWT auth, Socket.IO messaging, Prisma/PostgreSQL
- `web/` — Next.js 16 (App Router, TypeScript, Tailwind CSS 4) website
- `mobile/` — Expo SDK 58 React Native app (Expo Router, TypeScript)

One account can discover talent as a client and publish a freelancer profile. This is source code, not a hosted service.

## Requirements

Node.js 22+, pnpm, Docker with Compose (or an existing PostgreSQL database), and an Expo-compatible Android/iOS device or emulator for the mobile app.

## Setup

From the project root:

```bash
pnpm install                 # backend + mobile (root workspace)
pnpm --dir web install       # web has its own lockfile
cp backend/.env.example backend/.env
cp mobile/.env.example mobile/.env
cp web/.env.example web/.env
# Generate a unique local JWT secret:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# Paste that value into JWT_SECRET in backend/.env.
docker compose up -d postgres
cd backend
pnpm db:generate
pnpm db:migrate --name init
pnpm db:seed
pnpm dev
```

The database container is bound to localhost port **5433**. Alternatively set `DATABASE_URL` to your own database and skip Docker.

Check the API:

```bash
curl http://localhost:4000/api/v1/health   # {"ok":true}
```

### Website (web/)

```bash
pnpm --dir web dev      # http://localhost:3000
```

`web/.env` sets `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`). The backend's `CORS_ORIGINS` already includes `http://localhost:3000`. Pages: landing, sign in/register, discover with filters, profile detail, freelancer profile editor, client profile, saved freelancers, real-time chat (Socket.IO), account/blocks, and an admin moderation page for `ADMIN` users.

### Mobile (mobile/)

Expo SDK 58, TypeScript, Expo Router. Edit `mobile/.env`:

- Physical phone on same Wi-Fi: `http://YOUR_LAN_IP:4000`
- Android emulator: `http://10.0.2.2:4000`
- iOS simulator / web: `http://localhost:4000`

```bash
cd mobile
pnpm exec expo install --check
pnpm start
```

Scan the QR with an SDK-compatible Expo Go client or a development build. For Android local builds configure the Android SDK and run `pnpm exec expo run:android`. Use HTTPS/WSS for deployment; plain HTTP is for local development only. Restart Metro after editing `.env`.

## Demo accounts

In `backend`, run `SEED_DEMO=true pnpm db:seed` only on a disposable development database. Both `editor@example.test` and `client@example.test` use password `DemoPassword123!`. Never enable demo seed in production.

## Main flows

1. Register, open Discover, search by keyword or filter by category/tool/skill/budget/availability.
2. Open a profile, save it, or start a conversation. Messages persist in PostgreSQL and arrive over authenticated sockets.
3. Edit a freelancer profile (skills, tools, contacts, socials, portfolio) or a client company profile from Account.
4. Block/report profiles; unblock from Account. Admins (`ADMIN` role) get a moderation page for reports and user suspension.

## Verification

- `cd web && pnpm lint && pnpm exec tsc --noEmit && pnpm build`
- `cd mobile && pnpm exec tsc --noEmit && pnpm exec eslint . && pnpm exec expo export --platform web`
- `cd backend && pnpm test:smoke` against a running disposable seeded database.

## Remaining PRD gaps

Email verification, password reset, refresh-token rotation, gallery uploads/object storage, education/work history, push notifications, message attachments, weighted/AI ranking, age verification, account deletion/retention, and deployment hardening are not implemented. Tokens expire after 12 hours. Messages are not end-to-end encrypted. Payments, bidding, reviews and escrow are intentionally outside this MVP. See `ARCHITECTURE.md` for the data model and API routes.
