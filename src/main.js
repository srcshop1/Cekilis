import { supabase } from './supabaseClient.js'

// --- 1. Bağlantı testi ---
document.getElementById('testBtn').addEventListener('click', async () => {
  const el = document.getElementById('testResult')
  el.textContent = 'Test ediliyor...'
  el.className = 'result'

  const { data, error } = await supabase.from('katilimcilar').select('*').limit(1)

  if (error) {
    el.textContent = '❌ Bağlantı hatası: ' + error.message
    el.classList.add('error')
    console.error(error)
  } else {
    el.textContent = `✅ Bağlantı başarılı! (${data.length} kayıt bulundu)`
    el.classList.add('success')
  }
})

// --- 2. Katılımcı ekleme ---
document.getElementById('katilimForm').addEventListener('submit', async (e) => {
  e.preventDefault()
  const el = document.getElementById('formResult')
  const isim = document.getElementById('isim').value.trim()
  const email = document.getElementById('email').value.trim()

  const { error } = await supabase.from('katilimcilar').insert([{ isim, email }])

  if (error) {
    el.textContent = '❌ Hata: ' + error.message
    el.classList.add('error')
  } else {
    el.textContent = '✅ Katılım kaydedildi!'
    el.classList.add('success')
    e.target.reset()
    listeYenile()
  }
})

// --- 3. Listeleme ---
async function listeYenile() {
  const { data, error } = await supabase
    .from('katilimcilar')
    .select('*')
    .order('created_at', { ascending: false })

  const ul = document.getElementById('katilimciListesi')
  ul.innerHTML = ''

  if (error) {
    ul.innerHTML = `<li class="error">Hata: ${error.message}</li>`
    return
  }

  if (data.length === 0) {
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
