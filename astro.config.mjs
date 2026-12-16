import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://anezium.me',
  markdown: {
    shikiConfig: {
      theme: 'github-dark-default',
    },
  },
});
