import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Canvas token of src/index.css: behind the app, its splash screen and the phone's status bar.
const CANVAS = '#F6F7F9';
const DESCRIPTION = 'Counter sales, stock, purchases and khata for one store.';

export default defineConfig(({ mode }) => {
  // index.html's link previews need the app's full address. Set VITE_APP_URL in .env for production.
  const viteEnv = loadEnv(mode, '.', 'VITE_');
  const appUrl = viteEnv.VITE_APP_URL || 'http://localhost:3000';
  const appName = viteEnv.VITE_APP_NAME?.trim() || 'Store Manager';
  // The API (Bun + Hono) in development. The client calls relative /api/v1 and /uploads, so they are proxied there.
  const apiUrl = viteEnv.VITE_API_URL || 'http://localhost:5001';

  // The Windows app (../pc) starts from one file: its build puts the script and styles into index.html.
  const desktop = process.env.STORE_DESKTOP_BUNDLE === '1';

  return {
    build: desktop ? { outDir: '../pc/dist', emptyOutDir: true, cssCodeSplit: false, assetsInlineLimit: () => true, rolldownOptions: { output: { codeSplitting: false } } } : undefined,
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      tailwindcss(),
      {
        name: 'app-name-and-url',
        transformIndexHtml: { order: 'pre', handler: (html: string) => html.replaceAll('%VITE_APP_URL%', appUrl).replaceAll('%VITE_APP_NAME%', appName) },
      },
      VitePWA({
        // A new version waits until the person taps Update (utils/register_service_worker.ts), so nothing half-typed is lost.
        registerType: 'prompt',
        injectRegister: false,
        includeAssets: ['favicon.svg', 'apple-touch-icon.png'],
        manifest: {
          id: '/',
          name: appName,
          short_name: appName,
          description: DESCRIPTION,
          lang: 'en',
          dir: 'ltr',
          start_url: '/',
          scope: '/',
          display: 'standalone',
          // Opening the app again focuses the window that is open, so an unfinished bill is kept.
          launch_handler: { client_mode: 'focus-existing' },
          orientation: 'any',
          background_color: CANVAS,
          theme_color: CANVAS,
          categories: ['business', 'shopping', 'productivity'],
          icons: [
            { src: '/pwa-64.png', sizes: '64x64', type: 'image/png' },
            { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
            { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' },
            { src: '/pwa-maskable-192.png', sizes: '192x192', type: 'image/png', purpose: 'maskable' },
            { src: '/pwa-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
            { src: '/pwa-monochrome-512.png', sizes: '512x512', type: 'image/png', purpose: 'monochrome' },
          ],
          // Long-press the app icon. Pages every role can open.
          shortcuts: [
            { name: 'New sale', url: '/orders/new', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
            { name: 'Customers', url: '/customers', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
            { name: 'Products', url: '/products', icons: [{ src: '/pwa-192.png', sizes: '192x192' }] },
          ],
        },
        workbox: {
          // The app itself is kept for instant, flaky-network-proof starts.
          globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}'],
                    navigateFallback: 'index.html',
          // The API, pictures and the receipt pages customers scan are the server's own, on the same address.
          navigateFallbackDenylist: [/^\/api\//, /^\/uploads\//, /^\/v\//],
          cleanupOutdatedCaches: true,
          // Alerts for new WhatsApp messages (web push).
          importScripts: ['/push_sw.js'],
        },
      }),
    ],
    // Code shared with the server lives in the shared/ folder.
    resolve: { alias: { '@shared': fileURLToPath(new URL('./shared', import.meta.url)) } },
    // The production preview gets its own address, so its service worker never takes over the dev server's (3000).
    preview: { port: 4173 },
    server: {
      port: 3000,
      host: true,
      proxy: {
        '/api': { target: apiUrl, changeOrigin: false },
        '/uploads': { target: apiUrl, changeOrigin: false },
      },
    },
  };
});

