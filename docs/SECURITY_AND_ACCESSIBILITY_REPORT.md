# Security & Accessibility Audit Report — NexTo

**Date**: December 2026  
**Scope**: Backend API (`https://nexto-api.onrender.com`) & Frontend SPA (`https://nexto-client.onrender.com`)

---

## 1. Security Hardening Summary (OWASP Baseline — NFR 1.1, 2.1–2.4)

| Control | Implementation | Verification |
| :--- | :--- | :--- |
| **SQL Injection Prevention (`NFR 2.1`)** | Every PostgreSQL query uses parameterized placeholders (`$1`, `$2`, ...). Dynamic `ORDER BY` uses a strict static allowlist (`price_asc`, `price_desc`, `newest`, `oldest`). | Automated test `API-Q06` in `listing.query.api.test.js` sends `' OR '1'='1` and `;DROP TABLE` payloads safely. |
| **Cross-Site Scripting (`NFR 2.2`)** | React auto-escapes all rendered strings (zero `dangerouslySetInnerHTML` usage across `client/src/`). Input validators sanitize and reject `<` / `>` tags. | `category.validator.test.js` & `security.middleware.test.js`. |
| **Security Response Headers (OWASP ZAP)** | `security.middleware.js` sets `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Content-Security-Policy: default-src 'self'`, `Strict-Transport-Security` (production), and disables `X-Powered-By`. | Verified automatically in `security.middleware.test.js`. |
| **Password Security (`NFR 2.3`)** | Passwords hashed with `bcrypt` (`12` salt rounds). Never returned in any API payload. | Verified in `auth.api.test.js` & `profile.api.test.js`. |
| **Message Privacy & Encryption (`Req 6.9`, `NFR 2.4`)** | All private message bodies encrypted with **AES-256-GCM** (random IV + auth tag) prior to database storage. Strict participant check blocks non-participants and admins with `403 Forbidden`. | Verified in `message.api.test.js` and `admin.api.test.js` (`API-A12`). |
| **Safe Error Handling (`NFR 1.1`)** | `globalErrorHandler` and `apiNotFoundHandler` return clean JSON without stack traces, SQL errors, or filesystem paths. | Verified in `security.middleware.test.js`. |

---

## 2. Accessibility & WCAG 1.4.3 Contrast Audit (NFR 4.1–4.2)

### Color Contrast Verification (Target ≥ 4.5:1 for Normal Text)
| UI Element | Foreground | Background | Contrast Ratio | WCAG AA Pass |
| :--- | :--- | :--- | :---: | :---: |
| Primary Body Text | `#0f172a` | `#ffffff` | **17.4 : 1** | ✅ Pass |
| Muted Secondary Text | `#475569` | `#ffffff` | **7.5 : 1** | ✅ Pass |
| Primary Button (`Add Category`, `Submit`) | `#ffffff` | `#1d4ed8` | **6.7 : 1** | ✅ Pass |
| Danger Button (`Delete`) | `#ffffff` | `#dc2626` | **4.8 : 1** | ✅ Pass |
| Success Alert Banner | `#166534` | `#f0fdf4` | **6.9 : 1** | ✅ Pass |
| Error Alert Banner | `#991b1b` | `#fef2f2` | **7.9 : 1** | ✅ Pass |
| Status Pill — Active | `#166534` | `#dcfce7` | **6.5 : 1** | ✅ Pass |
| Status Pill — Deactivated | `#854d0e` | `#fef9c3` | **6.2 : 1** | ✅ Pass |
| Status Pill — Banned | `#991b1b` | `#fee2e2` | **7.3 : 1** | ✅ Pass |

### Semantic & Keyboard Accessibility Checklist (`axe` / Lighthouse)
- `<html lang="en">` and descriptive `<title>` + `<meta name="description">` present in `client/index.html`.
- All form inputs have associated `<label htmlFor="...">` or `aria-label`.
- All navigation bars, tabs, and modals use proper ARIA landmarks (`aria-label`, `role="tablist"`, `role="tab"`, `aria-selected`, `role="dialog"`, `aria-modal="true"`, `role="alert"`).
- All images include descriptive `alt` text.
- Mobile viewport responsive layout with accessible hamburger toggle (`aria-label="Toggle navigation menu"`).
