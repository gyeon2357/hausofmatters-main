import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import react from '@astrojs/react';
import markdoc from '@astrojs/markdoc';
import keystatic from '@keystatic/astro';
import cloudflare from '@astrojs/cloudflare';

export default defineConfig({
  devToolbar: { enabled: false },
  prefetch: true,
  // TODO: swap to the custom domain (hausofmatters.com) once that's live.
  site: 'https://hausofmatters.noeyg.workers.dev/',
  // No <Image>/astro:assets usage in this project (plain <img> everywhere),
  // so skip Astro's default Sharp-based image endpoint, which can't run in
  // the Workers runtime anyway.
  adapter: cloudflare({ imageService: 'passthrough' }),
  integrations: [sitemap(), react(), markdoc(), keystatic()],
  experimental: { svg: true, session: true },
  // This app never uses Astro sessions, but the Cloudflare adapter
  // unconditionally wires one up unless a driver is already set - and its
  // default (a Cloudflare KV binding) would otherwise fail the build with
  // "Invalid binding `SESSION`" since no such KV namespace exists.
  session: { driver: 'memory' },
  vite: {
    optimizeDeps: {
      exclude: ['@astrojs/compiler', '@keystatic/astro']
    }
  }
});
