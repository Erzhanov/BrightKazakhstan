# Bright Kazakhstan CRMP

A full-stack gaming community portal for a Kazakhstani GTA Criminal Russia Multiplayer (CRMP) server. Features a premium dark/green gaming design, full forum system, news, donation store, and admin panel with KZ/RU language switching.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/bright-kz run dev` — run the frontend (port auto-assigned)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — JWT signing secret

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, Wouter routing, Framer Motion, Shadcn/UI, TailwindCSS v4
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- Auth: JWT (jsonwebtoken) + bcryptjs
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `artifacts/bright-kz/` — React/Vite frontend
  - `src/pages/` — all 17 page components (Home, Login, Register, Forum, News, Donate, Admin, etc.)
  - `src/contexts/` — AuthContext (JWT), LanguageContext (KZ/RU)
  - `src/components/` — Header, Footer, AppLayout, shadcn/ui components
- `artifacts/api-server/` — Express 5 backend
  - `src/routes/` — auth, users, forum, news, server, donations, admin
  - `src/middlewares/auth.ts` — JWT middleware (requireAuth, requireRole, optionalAuth, signToken)
- `lib/db/` — Drizzle ORM schema and DB connection
  - `src/schema/` — users, forum (categories/threads/posts/likes), news, donations
- `lib/api-spec/openapi.yaml` — OpenAPI 3.1 spec (source of truth for API contracts)
- `lib/api-client-react/` — generated React Query hooks from Orval

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React Query hooks used on frontend
- JWT stored in localStorage; `setAuthTokenGetter` called in main.tsx so all API requests auto-include `Authorization: Bearer` header
- Language switching: `t(kz, ru)` function from LanguageContext, all UI text bilingual
- Dark theme enforced at root level — no light mode toggle needed
- Admin/mod roles enforced both server-side (requireRole middleware) and client-side (ProtectedRoute/AdminRoute components)

## Product

- Landing page with live server stats (players online, IP, version)
- Full forum: 7 categories (KZ+RU), threads, posts, likes, pinned/locked threads, search
- News system with articles, tags, author attribution
- Donation store with VIP/currency/vehicle categories, featured products
- User profiles with reputation, post counts, role badges
- Admin panel: user management (ban/unban, role change), news/forum/donation management
- KZ/RU language toggle in header

## Seed Data / Test Accounts

| Username | Email | Password | Role |
|---|---|---|---|
| BrightAdmin | admin@bright-kz.ru | admin123 | super_admin |
| Moderator_KZ | mod@bright-kz.ru | mod123456 | moderator |
| Erzhan_2008 | erzhan@example.com | user123456 | user |
| NightRider_KZ | nightrider@example.com | user123456 | user |
| DonorKing | donor@example.com | user123456 | user |

## User preferences

- Premium dark gaming aesthetic: dark background (#0a0a0f), neon green primary, gold secondary/accent
- KZ language is primary/default; RU is secondary
- Bilingual content (KZ + RU) using t(kz, ru) pattern throughout
- No emojis in UI

## Gotchas

- Always run codegen after changing the OpenAPI spec: `pnpm --filter @workspace/api-spec run codegen`
- API server must be rebuilt after route changes: workflow restart triggers `pnpm run build && pnpm run start`
- Donation products endpoint: `/api/donations/products` (not `/api/donations`)
- Forum threads with category filter: `GET /api/forum/threads?categoryId=X`
- Admin endpoints require `Authorization: Bearer <token>` header with moderator+ role
- The `setAuthTokenGetter` in `main.tsx` wires up token from localStorage to all API calls automatically

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
