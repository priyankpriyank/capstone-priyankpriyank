# Requirements Traceability Matrix (RTM) — NexTo

**Student**: Priyank Vora (`000922930`)  
**Project**: NexTo – An E-Commerce Platform  
**Status**: 100% of Functional & Non-Functional Requirements Implemented & Verified

---

## 1. Functional Requirements

| Req ID | Requirement Summary | Backend Implementation | Frontend Implementation | Automated Test Coverage | Status |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **1.1** | User registration with email uniqueness & password strength | `auth.controller.js` (`register`), `auth.validator.js` | `Register.jsx` | `auth.validator.test.js`, `auth.api.test.js`, `FE-01`, Newman #01–02 | ✅ |
| **1.2** | User login with credential verification & session token | `auth.controller.js` (`login`), `auth.middleware.js` | `Login.jsx`, `AuthContext.jsx` | `auth.api.test.js`, `FE-01`, Newman #03–04 | ✅ |
| **1.3** | User logout clearing session | `auth.controller.js` (`logout`) | `MainLayout.jsx`, `AuthContext.jsx` | `FE-01` | ✅ |
| **1.4** | Forgot & reset password with secure expiring token | `auth.controller.js`, `passwordReset.service.js` | `ForgotPassword.jsx`, `ResetPassword.jsx` | `auth.api.test.js` | ✅ |
| **1.5** | Role-based access control (Admin vs User) | `auth.middleware.js` (`authorizeAdmin`) | `AdminRoute.jsx`, `MainLayout.jsx` | `admin.api.test.js` (`API-A01–A02`), `category.api.test.js` (`API-C01`), `FE-07` | ✅ |
| **2.1** | View profile & user listings summary | `profile.controller.js` (`getProfile`) | `Profile.jsx` | `profile.api.test.js`, `FE-02`, Newman #06, #12 | ✅ |
| **2.2** | Edit user profile details (name/email) | `profile.controller.js` (`updateProfile`), `profile.validator.js` | `Profile.jsx` | `profile.validator.test.js`, `profile.api.test.js`, `FE-02`, Newman #07 | ✅ |
| **2.3** | Change password requiring current password | `profile.controller.js` (`changePassword`) | `Profile.jsx` | `profile.api.test.js`, `FE-03` | ✅ |
| **3.1–3.6** | Relational PostgreSQL schema (Users, Categories, Listings, Photos, Threads, Messages) & price > 0 | Supabase PostgreSQL schema, `listing.validator.js` | `CreateListing.jsx`, `Listings.jsx` | `listing.validator.test.js`, `listing.api.test.js` | ✅ |
| **4.1** | Create listing with title, description, price > 0, active category, ≥1 photo (`4.1.2`) | `listing.controller.js` (`createListing`), `upload.middleware.js` | `CreateListing.jsx` | `listing.validator.test.js`, `listing.api.test.js` (`API-08–11`), `FE-04`, Newman #09, #11 | ✅ |
| **4.2** | Browse all active listings publicly | `listing.controller.js` (`getActiveListings`) | `Listings.jsx` | `listing.api.test.js`, `FE-04`, Newman #10 | ✅ |
| **4.3** | View full listing details & photo gallery | `listing.controller.js` (`getListingDetails`) | `ListingDetails.jsx` | `listing.api.test.js`, `FE-04` | ✅ |
| **4.4** | Owner can edit their listing | `listing.controller.js` (`updateListing`) | `ListingDetails.jsx` | `listing.api.test.js`, `FE-05`, Newman #13 | ✅ |
| **4.5** | Owner can delete their listing | `listing.controller.js` (`deleteListing`) | `ListingDetails.jsx` | `listing.api.test.js`, `FE-05`, Newman #15–16 | ✅ |
| **4.6** | Owner can mark listing as sold / active | `listing.controller.js` (`toggleListingStatus`) | `ListingDetails.jsx` | `listing.api.test.js`, `FE-05`, Newman #14 | ✅ |
| **5.1** | Buyer sends message to seller on a listing | `message.controller.js` (`sendMessage`) | `ListingDetails.jsx` | `message.validator.test.js`, `message.api.test.js`, `FE-06`, Newman #20 | ✅ |
| **5.2** | Reuse existing thread for same buyer + seller + listing | `message.controller.js` (`sendMessage`) | `ListingDetails.jsx`, `Messages.jsx` | `message.api.test.js`, `FE-06`, Newman #21 | ✅ |
| **5.3** | View inbox of message threads | `message.controller.js` (`getInbox`) | `Messages.jsx`, `Home.jsx` | `message.api.test.js`, `FE-06`, Newman #22 | ✅ |
| **5.4** | Open thread, view messages, and send replies | `message.controller.js` (`getThreadDetails`, `replyToThread`) | `Messages.jsx` | `message.api.test.js`, `FE-06`, Newman #23–24 | ✅ |
| **5.5** | Persist all messages in PostgreSQL (encrypted at rest) | `messageEncryption.service.js`, `message.controller.js` | `Messages.jsx` | `message.api.test.js` | ✅ |
| **6.1** | Admin can view all user accounts | `admin.controller.js` (`getAllUsers`) | `AdminDashboard.jsx` | `admin.api.test.js` (`API-A03`), `FE-07`, Newman #26 | ✅ |
| **6.2** | Admin can deactivate a user account (blocks login) | `admin.controller.js` (`updateUserStatus`) | `AdminDashboard.jsx` | `admin.api.test.js` (`API-A04`), `FE-07`, Newman #27 | ✅ |
| **6.3** | Admin can ban a user account (blocks login) | `admin.controller.js` (`updateUserStatus`) | `AdminDashboard.jsx` | `admin.api.test.js` (`API-A05`) | ✅ |
| **6.4** | Admin can view all listings | `admin.controller.js` (`getAllListings`) | `AdminDashboard.jsx` | `admin.api.test.js` (`API-A09`), `FE-07`, Newman #28 | ✅ |
| **6.5** | Admin can delete any listing | `admin.controller.js` (`deleteListing`) | `AdminDashboard.jsx` | `admin.api.test.js` (`API-A10–A11`), `FE-07`, Newman #29 | ✅ |
| **6.6** | Admin can create a new category | `admin.controller.js` (`createCategory`) | `AdminDashboard.jsx` (Categories tab) | `category.validator.test.js`, `category.api.test.js` (`API-C02`), `FE-08`, Newman #30 | ✅ |
| **6.7** | Admin can edit/rename a category | `admin.controller.js` (`updateCategory`) | `AdminDashboard.jsx` (Categories tab) | `category.api.test.js` (`API-C04`), `FE-08`, Newman #31 | ✅ |
| **6.8** | Admin can deactivate a category (blocked for new listings) | `admin.controller.js` (`updateCategoryStatus`), `listing.controller.js` | `AdminDashboard.jsx`, `CreateListing.jsx` | `category.api.test.js` (`API-C05–C07`), `FE-08`, Newman #32–33 | ✅ |
| **6.9** | Admins MUST NOT access private message thread contents | `message.controller.js` (participant check) | No admin messages view | `admin.api.test.js` (`API-A12`) | ✅ |
| **7.1** | Search listings by title | `listing.controller.js` (`?search=`) | `Listings.jsx` | `listing.query.api.test.js` (`API-Q01`), `FE-09`, Newman #34 | ✅ |
| **7.2** | Filter listings by category | `listing.controller.js` (`?category=`) | `Listings.jsx` | `listing.query.api.test.js` (`API-Q02`), `FE-09`, Newman #35 | ✅ |
| **7.3** | Sort listings by price (asc/desc) and created date (newest/oldest) | `listing.controller.js` (`?sort=`) | `Listings.jsx` | `listing.query.api.test.js` (`API-Q03–Q05`), `FE-09`, Newman #36 | ✅ |

---

## 2. Non-Functional Requirements

| NFR ID | Requirement Summary | Verification / Evidence | Status |
| :--- | :--- | :--- | :---: |
| **NFR 1.1** | User-friendly errors without exposing stack traces, SQL, or paths | `security.middleware.js` (`globalErrorHandler`, `apiNotFoundHandler`), verified in `security.middleware.test.js` | ✅ |
| **NFR 2.1** | SQL injection prevention via parameterized queries | 100% of queries in `server/src/controllers/` use `$1, $2...` parameters + allowlist sort map; verified in `listing.query.api.test.js` (`API-Q06`) | ✅ |
| **NFR 2.2** | XSS protection via input validation & React output escaping + CSP | Validators reject `<script>` / angle brackets, React escapes JSX, CSP & `X-Content-Type-Options: nosniff` headers verified in `security.middleware.test.js` | ✅ |
| **NFR 2.3** | Strong one-way password hashing (no plaintext passwords) | `bcrypt` with 12 salt rounds in `auth.controller.js` & `profile.controller.js` | ✅ |
| **NFR 2.4** | Message confidentiality at rest | AES-256-GCM authenticated encryption in `messageEncryption.service.js` | ✅ |
| **NFR 3.1** | Responsive on desktop and mobile browsers | Responsive CSS Grid/Flexbox + mobile hamburger menu in `MainLayout.jsx` & all page stylesheets | ✅ |
| **NFR 3.2** | Clear confirmation messaging after key actions | Dedicated success banners (`#register-success-msg`, `#profile-info-success`, `#listing-success-msg`, `#listing-action-success-msg`, `#admin-action-success-msg`) | ✅ |
| **NFR 4.1** | WCAG 1.4.3 Contrast (Minimum ≥ 4.5:1) | High-contrast text tokens (`#0f172a` on `#ffffff`, `#1d4ed8` / `#166534` / `#991b1b` badges & buttons); documented in `SECURITY_AND_ACCESSIBILITY_REPORT.md` | ✅ |
| **NFR 4.2** | Semantic HTML, ARIA labels & keyboard navigation | `<header>`, `<nav>`, `<main>`, `aria-label`, `role="tablist"`, `role="dialog"`, `<label htmlFor>`, keyboard handlers | ✅ |
