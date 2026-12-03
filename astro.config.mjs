import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import vercel from '@astrojs/vercel';

export default defineConfig({
  devToolbar: { enabled: false },
  prefetch: true,
  site: 'https://hausofmatters-main.vercel.app/',
  adapter: vercel(),
  integrations: [sitemap(), react(), markdoc(), keystatic()],
  experimental: { svg: true },
  vite: {
    optimizeDeps: {
      exclude: ['@astrojs/compiler', '@keystatic/astro']
    }
  }
});
