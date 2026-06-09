---
name: Hasanpur Connect Architecture
description: Key architectural patterns and gotchas for the Hasanpur Connect project
---

## Admin Authentication
- 3-factor: `ADMIN_USERNAME` env + `ADMIN_PASSWORD` env + master key "7777000077"
- Sessions stored in `admin_sessions` table; `x-admin-token` header on all admin API calls
- `requireAdminAuth` middleware is in `artifacts/api-server/src/middlewares/adminAuth.ts` — returns `Promise<void>` with explicit returns
- Frontend: `useAdminToken()` helper in Admin.tsx returns headers object `{ "Content-Type": "application/json", "x-admin-token": token }`

## BASE Constant Pattern
- All direct fetch() calls in frontend components use: `const BASE = import.meta.env.BASE_URL?.replace(/\/$/, "") || ""`
- Generated React Query hooks (from api-client-react) don't need BASE — they use the configured base URL
- New Admin tabs use `fetch(${BASE}/api/...)` directly, not generated hooks

## Admin Tab Data Loading
- New admin tabs use `useState(() => { load(); })` pattern (not useEffect) — runs load on first render as a side effect
- This avoids missing useEffect dependency warnings while still loading data on mount

## Auth Hook
- `use-auth.ts` exports: `role`, `email`, `adminToken`, `setAuth(role, email, adminToken)`, `logout()`
- Role "visitor" = unauthenticated; "owner" = business owner; admin uses `adminToken` separately

## Why:
- These patterns were established during initial build and must be consistent across all new tabs/components
- Mixing patterns (e.g. using useEffect for some tabs, useState for others) causes inconsistent behavior
