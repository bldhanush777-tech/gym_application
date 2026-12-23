# Muscle Repair — Web & Mobile Deployment Guide

## 1. Environment Configuration
1. Copy `.env.example` to `.env.local` (or set environment variables in your host dashboard).
2. Configure strong secrets:
   - `MONGODB_URI`: Production MongoDB / MongoDB Atlas connection string.
   - `AUTH_SECRET`: Minimum 32-byte random string for HMAC-SHA256 `HttpOnly` session cookies.
   - `BOOTSTRAP_ADMIN_PASSWORD` & `BOOTSTRAP_RECEPTIONIST_PASSWORD`: Initial passwords seeded once when the `users` collection has no admin/receptionist.
   - `SMTP_*` & `WHATSAPP_*`: Real production email & WhatsApp Cloud API credentials.
3. `.env*.local` is excluded by `.gitignore` and never exposed to client components.

## 2. Web Packaging & Hosting
Configured with OpenGraph/Twitter SEO metadata, `/robots.txt`, `/sitemap.xml`, custom multi-size favicons (`favicon.ico`, `favicon-32x32.png`, `apple-touch-icon.png`), route-level `loading.tsx` skeletons, gzip compression (`compress: true`), AVIF/WebP optimization, and HTTP security/cache headers.

### Option A: Standard Node / Vercel
```bash
npm install
npm run typecheck
npm run build
npm start
```

### Option B: Docker Container (Standalone)
```bash
docker build -t muscle-repair-os .
docker run -p 3000:3000 --env-file .env.local muscle-repair-os
```

## 3. Mobile Packaging (PWA + Capacitor + Native Option)

### Fastest Route 1: Installable Progressive Web App (PWA)
- Configured via `public/manifest.json`, `public/sw.js` (network-first navigation + offline fallback `public/offline.html`, immutable asset caching, zero API caching), `public/icon-192.png`, `public/icon-512.png`, and `PwaInstallBanner.tsx`.
- Open the deployed HTTPS URL in Safari (iOS) -> **Share -> Add to Home Screen**, or Chrome (Android) -> **Install App**.

### Fastest Route 2: Capacitor Android / iOS App (`.apk` / `.aab`)
Requires Android Studio / Android SDK (`ANDROID_HOME`) or Xcode (macOS):
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
CAPACITOR_SERVER_URL=https://your-production-domain.com npx cap sync android
npx cap open android   # Build signed .apk or Play Store .aab
```

### Native Route (Flutter / Android)
If you later decide to build a dedicated native mobile UI in Flutter or native Android, both the **Flutter** and **Android CLI** plugins are already installed in your Antigravity workspace.
