# Final Regression & Live Deployment Verification Report — NexTo

**Date**: 2026-12-10  
**Target Environments**:
- **Frontend**: `https://nexto-client.onrender.com`
- **Backend API**: `https://nexto-api.onrender.com`
- **Database**: Supabase PostgreSQL (`egmmctduiommuciwnifi`)

---

## 1. Backend Unit & API Integration Tests (Jest + Supertest)

**Command**: `npm test`  
**Result**: **13 / 13 Test Suites Passed — 119 / 119 Tests Passed (0 Failed)** in `4.46s`

| Test Suite | Status | Coverage |
| :--- | :---: | :--- |
| `tests/auth.validator.test.js` | ✅ PASS | Registration & password complexity validation (`Req 1.1`) |
| `tests/auth.api.test.js` | ✅ PASS | Register, login, JWT/cookies, deactivated/banned block, forgot & reset password (`Req 1.1–1.4`) |
| `tests/profile.validator.test.js` | ✅ PASS | Profile field & password change validation (`Req 2.2–2.3`) |
| `tests/profile.api.test.js` | ✅ PASS | View profile/stats, update profile, change password (`Req 2.1–2.3`) |
| `tests/listing.validator.test.js` | ✅ PASS | Price > 0 (`Req 3.2.1`), photo count ≥ 1 (`Req 4.1.2`), title/description bounds |
| `tests/listing.api.test.js` | ✅ PASS | Create, browse, details, edit, mark sold, delete, owner authorization (`Req 4.1–4.6`) |
| `tests/listing.query.api.test.js` | ✅ PASS | Title search, category filter, price/date sort, SQL injection resistance (`Req 7.1–7.3`, `NFR 2.1`) |
| `tests/message.validator.test.js` | ✅ PASS | Message content length & sanitization (`Req 5.1`, `NFR 2.2`) |
| `tests/message.api.test.js` | ✅ PASS | Send message, thread reuse, inbox, replies, participant authorization, AES-256-GCM encryption (`Req 5.1–5.5`) |
| `tests/admin.api.test.js` | ✅ PASS | RBAC (`403`), view/deactivate/ban/reactivate users, view/delete any listing, admin blocked from private messages (`Req 1.5, 6.1–6.5, 6.9`) |
| `tests/category.validator.test.js` | ✅ PASS | Category name bounds, boolean status, XSS `<`/`>` rejection (`Req 6.6–6.8`, `NFR 2.2`) |
| `tests/category.api.test.js` | ✅ PASS | Admin create, rename, deactivate/reactivate category, block listing creation with deactivated category (`Req 6.6–6.8`) |
| `tests/security.middleware.test.js` | ✅ PASS | OWASP security headers, hidden `X-Powered-By`, clean 404/400 JSON with zero stack trace leaks (`NFR 1.1, 2.2`) |

---

## 2. Live Deployed API Regression (Postman / Newman)

**Command**: `npx newman run postman/NexTo_API_Collection.json`  
**Target**: `https://nexto-api.onrender.com`  
**Result**: **36 / 36 Requests Passed — 68 / 68 Assertions Passed (0 Failed)** in `17.8s` (avg response `414ms`)

```text
┌─────────────────────────┬────────────────────┬───────────────────┐
│                         │           executed │            failed │
├─────────────────────────┼────────────────────┼───────────────────┤
│              iterations │                  1 │                 0 │
│                requests │                 36 │                 0 │
│            test-scripts │                 36 │                 0 │
│      prerequest-scripts │                  3 │                 0 │
│              assertions │                 68 │                 0 │
├─────────────────────────┴────────────────────┴───────────────────┤
│ total run duration: 17.8s                                        │
│ total data received: 31.96kB (approx)                            │
│ average response time: 414ms [min: 76ms, max: 2.7s, s.d.: 697ms] │
└──────────────────────────────────────────────────────────────────┘
```

---

## 3. Live Production Security Headers Verification (Render)

Verified on `GET https://nexto-api.onrender.com/api/health` (`200 OK`):

| Header | Observed Live Value | Status |
| :--- | :--- | :---: |
| `X-Content-Type-Options` | `nosniff` | ✅ |
| `X-Frame-Options` | `DENY` | ✅ |
| `Referrer-Policy` | `strict-origin-when-cross-origin` | ✅ |
| `Content-Security-Policy` | `default-src 'self'` | ✅ |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains` | ✅ |
| `X-Powered-By` | *(hidden / `null`)* | ✅ |

---

## 4. Frontend Build & End-to-End Suite (Katalon Recorder)

- **Production Vite Build**: `npm --prefix client run build` — **0 errors**, built in `155ms`.
- **Katalon Suite (`client/tests/katalon/NexTo_Katalon_Suite.json`)**: **9 complete E2E flows (`FE-01` through `FE-09`)** covering Registration/Login, Profile, Password Change, Create Listing, Edit/Sold/Delete Listing, Messaging & Thread Reuse, Admin User/Listing Moderation, Admin Category Management, and Search/Filter/Sort.
