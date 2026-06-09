# Hasanpur Connect

The premier local business directory for Hasanpur, Uttar Pradesh — connecting residents with trusted local businesses.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 8080)
- `pnpm --filter @workspace/hasanpur-connect run dev` — run the frontend (port 22159)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `SESSION_SECRET` — for sessions

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 (port 8080, path `/api`)
- DB: PostgreSQL + Drizzle ORM
- Frontend: React + Vite + wouter + TanStack Query + shadcn/ui + Zustand
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/db/src/schema/index.ts` — DB schema (source of truth for all tables)
- `artifacts/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `artifacts/api-server/src/routes/index.ts` — all route registrations
- `artifacts/hasanpur-connect/src/App.tsx` — all frontend routes
- `artifacts/hasanpur-connect/src/pages/Admin.tsx` — full admin panel (all tabs)
- `artifacts/hasanpur-connect/src/pages/Dashboard.tsx` — business owner dashboard
- `artifacts/hasanpur-connect/src/components/home/` — homepage sections (Hero, Carousel, CategoryGrid, FeaturedSection, WebdevSection)
- `artifacts/hasanpur-connect/src/hooks/use-auth.ts` — auth hook (role, email, adminToken)

## Architecture decisions

- Admin auth uses 3-factor: `ADMIN_USERNAME` + `ADMIN_PASSWORD` env vars + master key "7777000077". Sessions stored in `admin_sessions` table; `x-admin-token` header used for all admin API calls.
- `use-auth` hook exports: `role`, `email`, `adminToken`, `setAuth(role, email, adminToken)`, `logout()`. New admin-panel tabs use `useAdminToken()` helper function for fetch headers.
- `BASE` constant in frontend: `import.meta.env.BASE_URL?.replace(/\/$/, "") || ""` — used for all direct API fetch calls in components that don't use generated hooks.
- Export routes at `/api/export/*` return UTF-8 CSV with BOM (Excel compatible).
- Carousel section hidden when no slides exist (renders nothing); same for webdev section.
- Business milestones are computed client-side from analytics data — no separate milestones API needed.
- `requireAdminAuth` middleware returns `Promise<void>` with explicit returns.

## Product

- Public: Browse businesses, categories, blog, search, community partners, government contacts
- Business owners: Register, dashboard (enquiries, reviews, products, milestones, analytics), pending/suspended status banners
- Admin panel: Full management of businesses, categories, reviews, blog, enquiries, popups, carousel, custom pages, community partners, govt contacts, leads, business reports, web dev enquiries, users, sessions/login history, analytics, export (CSV), settings
- Static pages: About, Contact, FAQ, Privacy Policy, Terms, Disclaimer, Review Policy
- Homepage: Hero with search, admin-managed carousel, category grid, featured businesses, webdev section

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Never run `pnpm dev` at workspace root — use `restart_workflow` to restart apps.
- After schema changes: run `pnpm --filter @workspace/db run push` then restart both workflows.
- After OpenAPI spec changes: run `pnpm --filter @workspace/api-spec run codegen` before typechecking.
- `pnpm run typecheck` must be run after any lib changes (`typecheck:libs` first).
- Admin tabs use `useState(() => { load(); })` pattern (not useEffect) for data loading — this runs load on first render as a side effect.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
