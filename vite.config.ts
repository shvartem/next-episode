import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.BASE_PATH ?? '/next-episode/',
  server: {proxy: {'/api': 'http://localhost:3001'}},
  plugins: [react()],
  resolve: {
    alias: {
      '~': fileURLToPath(new URL('./src', import.meta.url)),
      '#/shared': fileURLToPath(new URL('./shared', import.meta.url)),
    },
  },
})
