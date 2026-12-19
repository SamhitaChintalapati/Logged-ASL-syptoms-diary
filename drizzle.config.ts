import { existsSync } from 'node:fs'
import { defineConfig } from 'drizzle-kit'

// Locally, read DATABASE_URL from .env (never printed). In GitHub Actions it
// comes from the environment's secret.
if (existsSync('.env')) process.loadEnvFile('.env')

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema.ts',
  out: './drizzle',
  dbCredentials: { url: process.env.DATABASE_URL ?? '' },
})
