import { createClient } from '@supabase/supabase-js'

// ============================================================
// SUPABASE BAĞLANTISI BURADA KURULUYOR
// ============================================================
// .env dosyasındaki değerler Vite tarafından otomatik okunur.
// VITE_ öneki, bu değişkenlerin tarayıcıya gönderilebileceği anlamına gelir.

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (!supabaseUrl || !supabaseAnonKey) {
  console.error(
    '%c⚠️ Supabase bilgileri eksik! .env dosyasını oluştur ve SUPABASE_REHBER.md\'ye bak.',
    'color: orange; font-weight: bold;'
  )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
