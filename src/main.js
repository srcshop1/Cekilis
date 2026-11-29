import { supabase, supabaseUrl, supabaseAnonKey, envHazirMi, maskeliAnahtar } from './supabaseClient.js'

const TABLO = 'katilimcilar'

// Sayfa açılışında hangi bilgilerin yüklü olduğunu göster
const bilgiEl = document.getElementById('configInfo')
if (bilgiEl) {
  bilgiEl.innerHTML = envHazirMi
    ? `<span class="ok">✅ .env yüklendi</span><br>
       URL: <code>${supabaseUrl}</code><br>
       Key: <code>${maskeliAnahtar(supabaseAnonKey)}</code>`
    : `<span class="bad">❌ .env bulunamadı veya eksik</span>`
}

// --- 1. Bağlantı testi ---------------------------------------------------
// İki aşamalı: önce REST uç noktası (anahtar geçerli mi?), sonra tablo var mı?
document.getElementById('testBtn').addEventListener('click', async () => {
  const el = document.getElementById('testResult')
  el.className = 'result'
  el.textContent = 'Test ediliyor...'

  if (!envHazirMi) {
    el.className = 'result error'
    el.textContent = '❌ .env dosyasında URL veya anahtar eksik.'
    return
  }

  // Aşama 1: REST uç noktasına doğrudan istek at (tablo gerekmez)
  try {
    const res = await fetch(`${supabaseUrl}/rest/v1/`, {
      headers: {
        apikey: supabaseAnonKey,
        Authorization: `Bearer ${supabaseAnonKey}`,
      },
    })

    if (res.status === 401 || res.status === 403) {
      el.className = 'result error'
      el.textContent = `❌ Anahtar reddedildi (HTTP ${res.status}). Anahtarı yanlış kopyalamış olabilirsin.`
      return
    }

    if (!res.ok) {
      el.className = 'result error'
      el.textContent = `❌ Sunucuya ulaşıldı ama beklenmeyen yanıt: HTTP ${res.status}`
      return
    }
  } catch (err) {
    el.className = 'result error'
    el.textContent =
      '❌ Sunucuya ulaşılamadı. İnternet bağlantını veya URL\'yi kontrol et. (' + err.message + ')'
    return
  }

  // Aşama 2: Tablo oluşturulmuş mu?
  const { error } = await supabase.from(TABLO).select('id').limit(1)

  if (!error) {
    el.className = 'result success'
    el.textContent = `✅ Her şey hazır! Bağlantı kuruldu ve "${TABLO}" tablosu mevcut.`
    return
  }

  const kod = error.code || ''
  const tabloYok =
    kod === '42P01' || kod === 'PGRST205' || /does not exist|schema cache/i.test(error.message)

  if (tabloYok) {
    el.className = 'result warn'
    el.innerHTML =
      `✅ Bağlantı başarılı, anahtar geçerli!<br>` +
      `⚠️ Ama <code>${TABLO}</code> tablosu henüz yok.<br>` +
      `Supabase → <b>SQL Editor</b>'e gidip aşağıdaki SQL'i çalıştır:`
    const sql = document.getElementById('sqlBlok')
    if (sql) sql.style.display = 'block'
  } else {
    el.className = 'result error'
    el.textContent = `❌ Hata: ${error.message}`
  }
})

// --- 2. Katılımcı ekleme -------------------------------------------------
document.getElementById('katilimForm').addEventListener('submit', async (e) => {
  e.preventDefault()
  const el = document.getElementById('formResult')
  el.className = 'result'
  const isim = document.getElementById('isim').value.trim()
  const email = document.getElementById('email').value.trim()

  const { error } = await supabase.from(TABLO).insert([{ isim, email }])

  if (error) {
    el.className = 'result error'
    el.textContent = '❌ Hata: ' + error.message
    if (/row-level security/i.test(error.message)) {
      el.textContent += ' → SQL Editor\'deki policy\'leri çalıştırman gerekiyor.'
    }
  } else {
    el.className = 'result success'
    el.textContent = '✅ Katılım kaydedildi!'
    e.target.reset()
    listeYenile()
  }
})

// --- 3. Listeleme --------------------------------------------------------
async function listeYenile() {
  const ul = document.getElementById('katilimciListesi')
  const { data, error } = await supabase
    .from(TABLO)
    .select('*')
    .order('created_at', { ascending: false })

  ul.innerHTML = ''

  if (error) {
    ul.innerHTML = `<li class="error">Hata: ${error.message}</li>`
    return
  }

  if (!data || data.length === 0) {
    ul.innerHTML = '<li>Henüz katılımcı yok.</li>'
    return
  }

  data.forEach((k) => {
    const li = document.createElement('li')
    li.textContent = `${k.isim} — ${k.email}`
    ul.appendChild(li)
  })
}

document.getElementById('listeBtn').addEventListener('click', listeYenile)
listeYenile()
