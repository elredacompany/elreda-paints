import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, Plugin } from 'vite';
import dotenv from 'dotenv';
import { VitePWA } from 'vite-plugin-pwa';
import geminiHandler from './api/gemini';

dotenv.config();

function geminiAdvisorPlugin(): Plugin {
  return {
    name: 'gemini-advisor-plugin',
    configureServer(server) {
      server.middlewares.use('/api/gemini', async (req, res) => {
        await geminiHandler(req, res);
      });
      server.middlewares.use('/api/chat', async (req, res) => {
        await geminiHandler(req, res);
      });
    },
  };
}

const PWA_MANIFEST = {
  id: '/',
  name: 'شركة الرضا للدهانات والديكور',
  short_name: 'الرضا للدهانات',
  description: 'شركة الرضا - تطبيق احترافي لحساب مقاولات الدهانات والديكورات بدقة متناهية',
  theme_color: '#667eea',
  background_color: '#ffffff',
  display: 'standalone' as const,
  orientation: 'portrait' as const,
  start_url: '/',
  scope: '/',
  icons: [
    {
      src: '/pwa-192x192.png',
      sizes: '192x192',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'any',
    },
    {
      src: '/pwa-maskable-512x512.png',
      sizes: '512x512',
      type: 'image/png',
      purpose: 'maskable',
    },
  ],
};

function devManifestPlugin(): Plugin {
  return {
    name: 'dev-manifest-fallback-plugin',
    apply: 'serve',
    configureServer(server) {
      if (process.env.DISABLE_HMR !== 'true') return;
      server.middlewares.use((req, res, next) => {
        if (req.url === '/manifest.json' || req.url === '/manifest.webmanifest') {
          res.statusCode = 200;
          res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          res.end(JSON.stringify(PWA_MANIFEST, null, 2));
          return;
        }
        next();
      });
    },
  };
}

export default defineConfig(() => {
  const isHmrDisabled = process.env.DISABLE_HMR === 'true';

  return {
    plugins: [
      react(),
      tailwindcss(),
      geminiAdvisorPlugin(),
      devManifestPlugin(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        includeAssets: [
          'manifest.json',
          'offline.html',
          'assets/aistudio/logo_alreda.webp',
          'favicon.ico',
          'favicon.png',
          'apple-touch-icon.png',
          'pwa-192x192.png',
          'pwa-512x512.png',
          'pwa-maskable-512x512.png',
        ],
        manifest: PWA_MANIFEST,
        workbox: {
          skipWaiting: true,
          clientsClaim: true,
          cleanupOutdatedCaches: true,
          maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
          globPatterns: ['**/*.{js,css,html,ico,png,svg,webp}'],
          navigateFallbackDenylist: [/^\/api\//],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => url.pathname.startsWith('/api/'),
              handler: 'NetworkOnly',
            },
            {
              urlPattern: ({ request, url }) =>
                !url.pathname.startsWith('/api/') &&
                (request.mode === 'navigate' ||
                  request.destination === 'document' ||
                  request.destination === 'script' ||
                  request.destination === 'style'),
              handler: 'NetworkFirst',
              options: {
                cacheName: 'alreda-core-network-first-v2',
                networkTimeoutSeconds: 4,
              },
            },
            {
              urlPattern: ({ request }) =>
                request.destination === 'image' || request.destination === 'font',
              handler: 'StaleWhileRevalidate',
              options: {
                cacheName: 'alreda-media-swr',
              },
            },
          ],
        },
        devOptions: {
          enabled: !isHmrDisabled,
          type: 'module',
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: !isHmrDisabled,
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: isHmrDisabled ? null : {},
    },
  };
});
