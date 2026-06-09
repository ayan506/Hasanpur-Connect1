---
name: Hasanpur Connect DB Schema Field Names
description: Actual field names in DB tables — common gotchas where intuitive names differ from actual schema
---

## Key field name gotchas

| Table | Intuitive (wrong) | Actual (correct) |
|---|---|---|
| businessesTable | category | categoryId (FK) |
| businessesTable | city | pinCode |
| enquiriesTable | isRead | (doesn't exist) |
| reviewsTable | comment | content |
| webdevEnquiriesTable | email, status | (neither exists — has businessName, businessType, budget) |
| searchQueriesTable | ipAddress | sessionId |
| usersTable | isVerified | isSuspended (isVerified doesn't exist) |

## webdevEnquiriesTable actual fields
`id, name, phone, businessName, businessType, budget, message, createdAt`

## Export route
- Lives at `/api/export/*` (registered in routes/index.ts)
- All export routes require admin auth via `requireAdminAuth` middleware applied at router level
- Returns UTF-8 CSV with BOM prefix (`\uFEFF`) for Excel compatibility

## Why:
- Hit type errors on first pass of export.ts because field names were wrong
- Always check lib/db/src/schema/*.ts for exact field names before writing DB queries
