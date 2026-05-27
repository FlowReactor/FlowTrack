import path from 'node:path'
import process from 'node:process'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import electron from 'vite-plugin-electron/simple'

// Externalizes all node_modules so native modules (better-sqlite3, etc.)
// are loaded at runtime instead of bundled, preserving CJS globals (__dirname).
function externalizeNodeModules(id: string) {
  return !id.startsWith('.') && !path.isAbsolute(id) && id !== 'electron'
}

const sharedAlias = {
  '@shared': path.resolve(__dirname, 'shared'),
}

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      ...sharedAlias,
    },
  },
  plugins: [
    tailwindcss(),
    react(),
    electron({
      main: {
        entry: 'electron/main.ts',
        vite: {
          resolve: { alias: sharedAlias },
          build: {
            rollupOptions: {
              external: externalizeNodeModules,
            },
          },
        },
      },
      preload: {
        input: path.join(__dirname, 'electron/preload.ts'),
        vite: {
          resolve: { alias: sharedAlias },
          build: {
            rollupOptions: {
              external: externalizeNodeModules,
            },
          },
        },
      },
      renderer: process.env.NODE_ENV === 'test' ? undefined : {},
    }),
  ],
})
