/**
 * Konfigurasi Capacitor untuk mem-build aplikasi Diginurz menjadi file Android .APK / .AAB.
 * Jalankan di lingkungan lokal atau otomatis lewat .github/workflows/build-android-apk.yml.
 */
const capacitorConfig = {
  appId: 'studio.ai.diginurz.app',
  appName: 'Diginurz',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: {
    androidScheme: 'https',
  },
  android: {
    backgroundColor: '#070a0d',
    allowMixedContent: false,
    captureInput: true,
    webContentsDebuggingEnabled: false,
  },
};

export default capacitorConfig;
