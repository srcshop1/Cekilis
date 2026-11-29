import { defineConfig } from 'vite'

export default defineConfig({
  // GitHub Pages kullanırsan base'i '/Cekilis/' yap, Vercel kullanırsan '/' bırak
  base: '/',
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
})
