import { defineConfig } from 'vitest/config';
import tsconfigPaths from 'vite-tsconfig-paths';

/**
 * Test integrasi: memakai PostgreSQL SUNGGUHAN (DATABASE_URL_TEST), bukan mock.
 * Jalankan: npm run test:int   (pastikan `npm run db:up` sudah jalan)
 */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    globals: true,
    root: './',
    include: ['**/*.int-spec.ts'],
    globalSetup: ['./test/helpers/global-setup.ts'],
    // Semua file test memakai DB yang sama → jangan jalan paralel.
    fileParallelism: false,
    testTimeout: 30_000,
  },
});
