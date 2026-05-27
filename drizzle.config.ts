import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  schema: './electron/main/db/schema/index.ts',
  out: './electron/main/db/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: './dev.db',
  },
})
