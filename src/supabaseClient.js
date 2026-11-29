import { createClient } from '@supabase/supabase-js'

// ============================================================
// SUPABASE BAĞLANTISI BURADA KURULUYOR
// ============================================================
// .env dosyasındaki değerler Vite tarafından otomatik okunur.
// VITE_ öneki, bu değişkenlerin tarayıcıya gönderilebileceği anlamına gelir.

export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
export const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const envHazirMi = Boolean(supabaseUrl && supabaseAnonKey)

if (!envHazirMi) {
  console.error(
    "%c⚠️ Supabase bilgileri eksik! .env dosyasını oluştur ve SUPABASE_REHBER.md'ye bak.",
    'color: orange; font-weight: bold;'
  )
}

// Yeni tip anahtarlar (sb_publishable_...) JWT değildir; uyarı vermemesi için
// yalnızca gerçekten geçersiz bir durumda hata veririz.
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder'
)

// Anahtarı ekranda güvenli şekilde göstermek için maskeleme
export function maskeliAnahtar(key) {
  if (!key) return '(yok)'
  if (key.length <= 16) return key
  return `${key.slice(0, 14)}…${key.slice(-4)}`
}
