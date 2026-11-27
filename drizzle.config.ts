import { defineConfig } from 'drizzle-kit';

// Memuat .env tanpa paket tambahan (fitur bawaan Node >= 20.12).
try {
  process.loadEnvFile();
} catch {
  // .env tidak ada: pakai environment variable yang sudah di-set.
}

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/database/schema.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
  strict: true,
  verbose: true,
});
