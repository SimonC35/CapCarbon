import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = env['VITE_API_BASE_URL'] ?? 'http://localhost:3001';
  // Escape special regex chars in the URL (handles https://api.example.com)
  const apiPattern = new RegExp(`^${apiUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`);

  return {
    plugins: [
      react(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: ['icons/*.png', 'icons/*.svg', 'icons/*.ico', 'screenshots/*.svg'],
        devOptions: {
          enabled: true,
          type: 'module',
        },
        manifest: {
          id: '/',
          name: 'CarbonSite',
          short_name: 'CarbonSite',
          description: 'Estimate the carbon footprint of any physical site',
          theme_color: '#0a0a0a',
          background_color: '#f5f0e8',
          display: 'standalone',
          orientation: 'portrait',
          start_url: '/',
          icons: [
            { src: '/icons/pwa-64x64.png', sizes: '64x64', type: 'image/png' },
            { src: '/icons/pwa-192x192.png', sizes: '192x192', type: 'image/png' },
            { src: '/icons/pwa-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
            { src: '/icons/maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          ],
          screenshots: [
            {
              src: '/screenshots/mobile.svg',
              sizes: '390x844',
              type: 'image/svg+xml',
              label: 'Dashboard — mobile',
            },
            {
              src: '/screenshots/desktop.svg',
              sizes: '1280x800',
              type: 'image/svg+xml',
              form_factor: 'wide',
              label: 'Dashboard — desktop',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
          runtimeCaching: [
            {
              urlPattern: apiPattern,
              handler: 'NetworkFirst',
              options: {
                cacheName: 'api-cache',
                expiration: { maxEntries: 50, maxAgeSeconds: 60 },
                networkTimeoutSeconds: 5,
              },
            },
          ],
        },
      }),
    ],
    server: {
      port: 5173,
      host: true, // écoute sur 0.0.0.0 → accessible depuis le réseau local
      proxy: {
        // Proxie /api/* → http://localhost:3001/* en dev
        // Le browser ne voit que localhost:5173 → zéro problème CORS en dev
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api/, ''),
        },
      },
    },
  };
});
