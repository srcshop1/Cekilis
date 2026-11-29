import { defineConfig } from 'vite'
import { readFileSync, copyFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sqlYolu = resolve(process.cwd(), 'supabase/schema.sql')

/**
 * 1) /kurulum.sql  →  kopyalanabilir kurulum SQL'i (tek kaynak: supabase/schema.sql)
 * 2) 404.html      →  GitHub Pages'te /yetkili gibi adreslerin doğrudan açılması için
 */
function yayinDosyalari() {
  return {
    name: 'yayin-dosyalari',
    configureServer(sunucu) {
      sunucu.middlewares.use('/kurulum.sql', (_istek, yanit) => {
        try {
          yanit.setHeader('Content-Type', 'text/plain; charset=utf-8')
          yanit.end(readFileSync(sqlYolu, 'utf8'))
        } catch {
          yanit.statusCode = 404
          yanit.end('supabase/schema.sql bulunamadı')
        }
      })
    },
    generateBundle() {
      try {
        this.emitFile({
          type: 'asset',
          fileName: 'kurulum.sql',
          source: readFileSync(sqlYolu, 'utf8'),
        })
      } catch {
        /* dosya yoksa atla */
      }
    },
    writeBundle(secenekler) {
      const klasor = resolve(process.cwd(), secenekler.dir || 'dist')
      try {
        copyFileSync(resolve(klasor, 'index.html'), resolve(klasor, '404.html'))
        copyFileSync(resolve(klasor, 'index.html'), resolve(klasor, '200.html'))
      } catch {
        /* yoksay */
      }
    },
  }
}

export default defineConfig({
  // GitHub Pages: BASE_PATH=/Cekilis/   •   Vercel/yerel: boş bırak → '/'
  base: process.env.BASE_PATH || '/',
  define: {
    __YAPI_ZAMANI__: JSON.stringify(
      new Date().toISOString().slice(0, 16).replace('T', ' ') + ' UTC'
    ),
  },
  plugins: [yayinDosyalari()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
})
