# Panduan Format APK Android — Diginurz

Diginurz sudah dikonfigurasi agar mendukung **3 cara resmi** untuk menjadi aplikasi Android:

## 1. Install Langsung di HP Android (WebAPK — 1 Klik, Tanpa Android Studio)
1. Buka URL aplikasi Diginurz yang sudah di-publish melalui **Google Chrome** di HP Android.
2. Klik tombol **Install App** di bilah atas atau buka menu **3 Garis → Aplikasi Android (APK) → Install di HP Sekarang**.
3. Android Chrome akan otomatis membungkus aplikasi menjadi **WebAPK** lengkap dengan ikon Diginurz di home screen, splash screen, mode layar penuh (`standalone`), dan dukungan offline.

## 2. Generate File `.apk` Otomatis via GitHub Actions (Gratis, Tanpa Install Android Studio)
1. Push repositori ini ke GitHub Anda (gunakan tombol **Sync to GitHub** di AI Studio).
2. Buka tab **Actions** di repositori GitHub Anda lalu pilih workflow **Build Diginurz Android APK**.
3. Klik **Run workflow** (atau otomatis berjalan saat push ke branch `main`).
4. Setelah selesai (~3 menit), unduh file **`Diginurz-Android-APK`** (`app-debug.apk`) dari bagian **Artifacts** dan langsung install di HP Android.

## 3. Build `.apk` / `.aab` untuk Google Play Store via PWABuilder atau Capacitor Lokal
- **PWABuilder (TWA):** Publish aplikasi terlebih dahulu, lalu buka `https://www.pwabuilder.com`, masukkan URL publik Diginurz, dan unduh paket **Android (.apk & .aab)**. Manifest, Service Worker, dan ikon maskable `512x512` sudah memenuhi seluruh persyaratan.
- **Capacitor Lokal (dengan Android Studio):**
  ```bash
  npm install
  npm run build
  npm install -D @capacitor/core @capacitor/cli @capacitor/android
  npx cap add android
  npx cap sync android
  npx cap open android
  ```
  Di Android Studio, pilih **Build → Build Bundle(s) / APK(s) → Build APK(s)**.
