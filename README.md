# SkillConnect — Talent Marketplace

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

Full-stack MVP with three apps sharing one Express REST API + Socket.IO + PostgreSQL/Prisma backend:

- `backend/` — Express API, JWT auth, Socket.IO messaging, Prisma/PostgreSQL
- `web/` — Next.js 16 (App Router, TypeScript, Tailwind CSS 4) website
- `mobile/` — Expo SDK 58 React Native app (Expo Router, TypeScript)

One account can discover talent as a client and publish a freelancer profile. This is source code, not a hosted service.

## License

Copyright (c) 2026 SkillConnect

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

## Requirements

Node.js 22+, pnpm, and an existing PostgreSQL database (or run one locally). For the mobile app, an Expo-compatible Android/iOS device or emulator.

## Local Development

Each service is independent — develop and deploy separately.

### Backend

```bash
cd backend
pnpm install
cp .env.example .env
# Generate a unique JWT secret:
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
# Paste that value into JWT_SECRET in .env
# Set DATABASE_URL to your PostgreSQL connection string
pnpm db:generate
pnpm db:migrate --name init
pnpm db:seed      # optional: seed demo data
pnpm dev          # http://localhost:4000
```

Health check:
```bash
curl http://localhost:4000/api/v1/health   # {"ok":true}
```

### Web

```bash
cd web
pnpm install
cp .env.example .env
# Set NEXT_PUBLIC_API_URL to backend URL (default: http://localhost:4000)
pnpm dev          # http://localhost:3000
```

The backend's `CORS_ORIGINS` should include `http://localhost:3000`.

### Mobile

Expo SDK 58, TypeScript, Expo Router. Edit `mobile/.env`:

- Physical phone on same Wi-Fi: `http://YOUR_LAN_IP:4000`
- Android emulator: `http://10.0.2.2:4000`
- iOS simulator / web: `http://localhost:4000`

```bash
cd mobile
pnpm install
pnpm start
```

Scan the QR with an SDK-compatible Expo Go client or a development build. For Android local builds, configure the Android SDK and run `pnpm exec expo run:android`. Use HTTPS/WSS for deployment; plain HTTP is for local development only. Restart Metro after editing `.env`.

## Deployment

Each service can be deployed independently:

- **Backend**: Use `backend/Dockerfile` or deploy to a Node.js platform (Render, Railway, etc.). Set `DATABASE_URL`, `JWT_SECRET`, `PORT`, and `CORS_ORIGINS` as environment variables. Run `prisma migrate deploy` on startup (the Dockerfile includes this).
- **Web**: Use `web/Dockerfile` or deploy to Vercel/Netlify/Render. Set `NEXT_PUBLIC_API_URL` at build time. The Dockerfile builds with `output: "standalone"`.
- **Mobile**: Build with EAS (`eas build`) and deploy to stores. Use EAS for OTA updates (`eas update`). Ensure your production API URL uses HTTPS/WSS.

## Demo Accounts

In `backend`, run `SEED_DEMO=true pnpm db:seed` only on a disposable development database. Both `editor@example.test` and `client@example.test` use password `DemoPassword123!`. Never enable demo seed in production.

## Main Flows

1. Register, open Discover, search by keyword or filter by category/tool/skill/budget/availability.
2. Open a profile, save it, or start a conversation. Messages persist in PostgreSQL and arrive over authenticated sockets.
3. Edit a freelancer profile (skills, tools, contacts, socials, portfolio) or a client company profile from Account.
4. Block/report profiles; unblock from Account. Admins (`ADMIN` role) get a moderation page for reports and user suspension.

## Verification

- `cd web && pnpm lint && pnpm exec tsc --noEmit && pnpm build`
- `cd mobile && pnpm exec tsc --noEmit && pnpm exec eslint . && pnpm exec expo export --platform web`
- `cd backend && pnpm test:smoke` against a running disposable seeded database.

## Remaining PRD Gaps

Email verification, password reset, refresh-token rotation, gallery uploads/object storage, education/work history, push notifications, message attachments, weighted/AI ranking, age verification, account deletion/retention, and deployment hardening are not implemented. Tokens expire after 12 hours. Messages are not end-to-end encrypted. Payments, bidding, reviews and escrow are intentionally outside this MVP. See `ARCHITECTURE.md` for the data model and API routes.

### Login CAPTCHA

Web and mobile sign-in both use a six-digit image generated by the API. Fetch `GET /api/v1/captcha` and display the returned `image` data URL. Send the returned `id` as `captchaId` and the user's answer as a string in `captchaCode` alongside the email and password in `POST /api/v1/auth/login`. Codes expire after three minutes and each login attempt consumes its challenge, even when credentials are incorrect. Registration is unchanged.

Install the updated backend dependencies with `pnpm install --frozen-lockfile` and restart the API when deploying the updated clients. No CAPTCHA service keys are needed. Challenges live in memory in one API process. For multiple API instances, use a shared store with atomic consumption and expiry, or route challenge creation and login to the same process. Run `node --test src/captcha.test.js` from `backend/` to check the challenge lifecycle.
