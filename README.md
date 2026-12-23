# Muscle Repair — Precision Gym Operations & Membership OS

A complete, production-hardened full-stack gym operations, membership management, and member self-service platform built with **Next.js 14 (App Router)**, **TypeScript**, **Tailwind CSS**, **Framer Motion**, **Recharts**, **MongoDB + Mongoose**, **node-cron**, and **Nodemailer**.

Designed around a **Three-Pillar Personnel Architecture** (**Clients**, **Trainers**, and **Labour/Facility Staff**), **Role-Based Access Control (`ADMIN`, `RECEPTIONIST`, `CUSTOMER`)**, an **Automated 7-Day Expiry Reminder Engine**, and **Web + Mobile PWA / Capacitor packaging**.

---

## Key Features & Modules

### 1. Authentication, Security & Role-Based Access Control
- **Cryptographic Cookie Sessions**: `scrypt` password hashing with per-user random salts (`node:crypto`), timing-safe comparison, and HMAC-SHA256 signed `HttpOnly` cookies (`mr_session`).
- **Auth Flows**: Sign In (`/login`), Customer Signup (`/signup`), Forgot Password & single-use 15-minute Reset Tokens (`/reset-password`), and Sign Out.
- **Role-Based Access Control (RBAC)** enforced in `src/middleware.ts` and server-side API guards (`requireAuth()`):
  - **`ADMIN`**: Full operational control, client wipes, database telemetry/reset, package & staff CRUD, payroll adjustments, cron triggers, and user access management (`/users`).
  - **`RECEPTIONIST`**: Dashboard, member enrollment, renewals, freezes, payment settlements, attendance roll-call, maintenance tickets, and reminder alerts.
  - **`CUSTOMER`**: Isolated Member Self-Service Portal (`/portal`) showing their membership validity, countdown, assigned trainer, payment receipts, and available packages.
- **Secrets Lockdown**: All DB URIs, `AUTH_SECRET`, SMTP, and WhatsApp credentials live strictly in server-side `.env.local` (excluded via `.gitignore`), with `.env.example` provided for deployment.

### 2. Core Operational Modules
1. **Command Center Dashboard (`/`)**:
   - Live MongoDB KPI cards: Active Members, Expiring Within 7 Days, Monthly Revenue Collected, and Staff On Duty Today.
   - **Urgent Renewal Radar**: Highlights memberships expiring in `<= 7` days with one-click WhatsApp reminders and Quick Renew chaining.
   - **Live Recharts Analytics**: 6-month revenue and retention aggregations calculated directly from MongoDB collections.
   - **`Cmd/Ctrl + K` Command Palette**: Instant global search and navigation launcher.
2. **Client & Package Management (`/clients`)**:
   - Filterable Member Directory (`ALL`, `ACTIVE`, `EXPIRING_SOON`, `EXPIRED`, `FROZEN`) with auto-generated IDs (`MR-2026-XXXX`).
   - **Zero-Day-Loss Quick Renew**: Chains renewals directly from current expiration dates so members never lose remaining days.
   - **Membership Freeze Engine**: Pauses passes and shifts expiration dates forward by paused days upon resume.
   - **Financial Ledger & Printable Receipts**: Tracks UPI, Cash, Card, and Bank Transfer payments with partial/pending balances and printable digital receipts (`REC-2026-XXXXX`).
   - **Package Tier Architect**: Full CRUD for custom plans, durations, pricing, features, and Personal Training (PT) inclusion flags.
3. **Trainer Management (`/trainers`)**:
   - Employee codes (`TR-XXX`), specializations, certifications, shift allocation (`MORNING`, `EVENING`, `FULL_DAY`), assigned PT client rosters, base salary + per-client PT commission calculations.
4. **Labour & Facility Staff (`/labour`)**:
   - Housekeeping, Maintenance, Security, and Front Desk staff codes (`LB-XXX`), ID proof records, daily/monthly wage configuration, salary advances/deductions, and automatic month-end net payable calculation.
5. **Daily Roll-Call Attendance (`/attendance`)**:
   - Unified bulk daily attendance (`PRESENT`, `HALF_DAY`, `ABSENT`, `PAID_LEAVE`) across Trainers and Facility Staff with shift remarks and date switching.
6. **Equipment Maintenance Tracker (`/maintenance`)**:
   - Ticket lifecycle (`OPEN` → `IN_PROGRESS` → `FIXED`) with category tags and priority indicators.
7. **Automated 7-Day Expiry Reminder Engine (`/cron`)**:
   - Daily `09:00 AM` (`Asia/Kolkata`) `node-cron` job scanning active passes expiring in 7 days (`sevenDaySent === false`), updating status to `EXPIRING_SOON`, dispatching email/WhatsApp alerts, logging to `reminderlogs`, plus a midnight overdue expiration job (`00:01 AM`).

---

## Visual System & High-Craft Motion

- **Industrial Athletic Precision** dark-first palette: Deep Carbon `#090B0E` canvas, `#12161C` elevated surfaces, `1px` hairlines (`rgba(255,255,255,0.06)`), Athletic Volt `#E5FF00`, Crimson `#EF4444`, and `tabular-nums` JetBrains Mono counters.
- **60fps Reusable Motion Primitives** (`src/components/ui/MotionPrimitives.tsx`, respecting `prefers-reduced-motion`):
  - `ToggleSquash`: Spring switch with mid-flight thumb squash-and-stretch.
  - `HoldToConfirmButton`: Press-and-hold (`900ms`) tension fill protecting destructive wipes, deletions, and DB resets.
  - `MagneticButton`: Cursor-reactive spring attraction field on primary CTAs.
  - `TabPillGlide`: Shared-element `layoutId` gliding active tab pills and roll-call selectors.
  - `SkeletonHandoff`: Smooth `AnimatePresence` Expo-Out transition from loading skeletons (`loading.tsx`) to live MongoDB data.
  - `ProgressActionButton`: Stateful morphing button transitioning cleanly through `idle` → sweeping `loading` progress → `success` / `error`.

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons
- **Backend & Jobs**: Next.js Route Handlers, `node-cron`, Nodemailer, `date-fns` / `date-fns-tz`
- **Database**: MongoDB with Mongoose ODM (9 collections: `clients`, `trainers`, `labour`, `packages`, `attendances`, `maintenancetickets`, `reminderlogs`, `activities`, `counters`, `users`)
- **Packaging**: PWA (`manifest.json`, `sw.js`, `offline.html`, custom PNG/ICO favicons), SEO (`robots.ts`, `sitemap.ts`, OpenGraph), Docker (`Dockerfile`), and Capacitor (`capacitor.config.ts`)

---

## Getting Started

### 1. Prerequisites
- **Node.js** `20+`
- **MongoDB** running locally or on MongoDB Atlas

### 2. Environment Setup
Copy `.env.example` to `.env.local` and configure your secrets:

```bash
cp .env.example .env.local
```

Update the values inside `.env.local`:
- `MONGODB_URI` — MongoDB connection string (e.g., `mongodb://127.0.0.1:27017/muscle_repair_db`)
- `AUTH_SECRET` — Strong random string (at least 32 characters) for signing session cookies
- `BOOTSTRAP_ADMIN_EMAIL` / `BOOTSTRAP_ADMIN_PASSWORD` — Initial Admin account seeded once on an empty database
- `BOOTSTRAP_RECEPTIONIST_EMAIL` / `BOOTSTRAP_RECEPTIONIST_PASSWORD` — Initial Receptionist account
- `SMTP_*` & `WHATSAPP_*` — Optional email & WhatsApp Cloud API credentials

### 3. Install, Typecheck, Build & Run

```bash
# Install dependencies
npm install

# Run TypeScript check
npm run typecheck

# Development server
npm run dev

# Production build & start
npm run build
npm start
```

Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## Web & Mobile Deployment

See [`DEPLOYMENT.md`](./DEPLOYMENT.md) for full instructions on:
- **Web Hosting**: Standard Node / Vercel / Docker standalone builds (`Dockerfile`)
- **Mobile PWA**: Install directly on iOS Safari / Android Chrome via Service Worker & Web App Manifest
- **Capacitor Native Wrapper**: Package for Android (`.apk` / `.aab`) and iOS using `capacitor.config.ts`

---

## Project Structure

```text
src/
├── app/
│   ├── api/            # REST API routes (auth, clients, trainers, labour, attendance, maintenance, cron, portal, users)
│   ├── attendance/     # Daily roll-call module
│   ├── clients/        # Member directory & package tier architect
│   ├── cron/           # 7-day expiry engine console
│   ├── labour/         # Facility staff & wage ledger
│   ├── login/          # Sign in & password recovery
│   ├── maintenance/    # Equipment breakdown tickets
│   ├── portal/         # Customer self-service portal
│   ├── reset-password/ # Token password reset flow
│   ├── signup/         # Customer registration
│   ├── trainers/       # Coach roster & PT commission tracker
│   ├── users/          # Admin RBAC user management
│   └── page.tsx        # Command Center Dashboard
├── components/         # Layout shell, modals, drawers, PWA banner, skeletons & motion primitives
├── context/            # AppContext (session, RBAC state, modal triggers)
├── lib/
│   ├── auth/           # scrypt password hashing, HMAC tokens, session guards
│   ├── cron/           # node-cron 9:00 AM IST & midnight expiry engine
│   └── db/             # MongoDB connection, Mongoose schemas, DB service & seed baseline
└── middleware.ts       # Route protection & role isolation
```
