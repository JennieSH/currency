/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  base: '/currency/',
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        name: '匯率 FX',
        short_name: '匯率',
        description: '匯率換算 · Currency converter',
        lang: 'zh-Hant',
        display: 'standalone',
        start_url: '.',
        scope: '.',
        background_color: '#F5F4EE',
        theme_color: '#F5F4EE',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico}'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => url.pathname.endsWith('/rates.json'),
            handler: 'NetworkFirst',
            options: { cacheName: 'currency-rates', networkTimeoutSeconds: 5 },
          },
        ],
      },
    }),
  ],
  test: { environment: 'node' },
});
