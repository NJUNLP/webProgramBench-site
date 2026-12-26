import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://njunlp.github.io',
  base: '/webProgramBench-site',
  output: 'static',
  server: { host: '0.0.0.0' },
  integrations: [react()],
});
