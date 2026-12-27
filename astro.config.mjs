import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: process.env.SITE_URL,
  output: 'static',
  server: { host: '0.0.0.0' },
  integrations: [react()],
});
