import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://arifur-rahman-shuvro.github.io',
  base: '/corpus_medicus',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // External files only, so the Content Security Policy needs no inline exceptions.
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
