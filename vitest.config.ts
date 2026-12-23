import { defineConfig } from 'vitest/config';
export default defineConfig({
  test: {
    include: ['tests/{unit,integration}/**/*.test.ts'],
    coverage: { include: ['src/engines/**', 'src/core/store/**'], thresholds: { lines: 90, functions: 90, branches: 90 } },
  },
});
