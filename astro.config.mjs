import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import mdx from '@astrojs/mdx';
import { readFileSync } from 'node:fs';
import imageSitemap from './scripts/image-sitemap.mjs';
const aliases = JSON.parse(
  readFileSync(new URL('./config/redirects.json', import.meta.url), 'utf8'),
);
const site = JSON.parse(
  readFileSync(new URL('./config/site.json', import.meta.url), 'utf8'),
);
export default defineConfig({
  site: site.origin,
  output: 'static',
  publicDir: './static',
  trailingSlash: 'always',
  integrations: [react(), mdx(), imageSitemap({ origin: site.origin })],
  server: { host: '127.0.0.1', port: 3000 },
  devToolbar: { enabled: false },
  redirects: Object.fromEntries(
    Object.entries(aliases)
      .filter(([key]) => !key.endsWith('/'))
      .map(([key, value]) => [key, String(value).replace(/\/$/, '') + '/']),
  ),
});
