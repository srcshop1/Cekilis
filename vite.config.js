import { defineConfig } from 'vite'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sqlYolu = resolve(process.cwd(), 'supabase/schema.sql')

/**
 * supabase/schema.sql dosyasını site üzerinden erişilebilir yapar:
 *   /kurulum.sql  →  kopyalanabilir kurulum SQL'i
 * Tek kaynak dosya: supabase/schema.sql
 */
function kurulumSql() {
  return {
    name: 'kurulum-sql',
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
      this.emitFile({
        type: 'asset',
        fileName: 'kurulum.sql',
        source: readFileSync(sqlYolu, 'utf8'),
      })
    },
  }
}

export default defineConfig({
  // GitHub Pages kullanırsan base'i '/Cekilis/' yap, Vercel kullanırsan '/' bırak
  base: '/',
  plugins: [kurulumSql()],
  server: {
    host: '0.0.0.0',
    allowedHosts: true,
  },
})
