import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://arifur-rahman-shuvro.github.io',
  base: '/corpus_medicus',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
  // Shiki writes style attributes, which the security policy forbids.
  markdown: { syntaxHighlight: false },
  integrations: [react(), mdx()],
  // Astro emits the policy as a meta tag and adds hashes for the scripts it inlines.
  security: {
    csp: {
      directives: ["default-src 'self'", "base-uri 'self'", "object-src 'none'", "form-action 'self'"],
      // The search engine is WebAssembly. This permits compiling it, not evaluating text as script.
      scriptDirective: { resources: ["'self'", "'wasm-unsafe-eval'"] },
    },
  },
  build: { inlineStylesheets: 'never' },
  vite: { build: { assetsInlineLimit: 0 } },
});
