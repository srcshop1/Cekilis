/* ------------------------------- SÜRÜM ------------------------------- */

// Vite derleme sırasında doldurur; hangi sürümün yayında olduğunu gösterir
export const YAPI_ZAMANI =
  typeof __YAPI_ZAMANI__ !== 'undefined' ? __YAPI_ZAMANI__ : 'geliştirme'

/* ------------------------------- ADRESLER ------------------------------- */

// Uygulama alt dizinde yayınlanabilir (GitHub Pages → /Cekilis/)
export const TABAN = ((import.meta.env && import.meta.env.BASE_URL) || '/').replace(/\/+$/, '')

/** Site içi adresi taban yolla birlikte üretir: '/yetkili' → '/Cekilis/yetkili' */
export function url(yol = '/') {
  const temiz = yol.startsWith('/') ? yol : '/' + yol
  return `${TABAN}${temiz}`
}

/* ------------------------------- ZAMAN ------------------------------- */

export function kalanSure(bitis) {
  const ms = new Date(bitis).getTime() - Date.now()
  const t = Math.max(0, ms)
  return {
    ms,
    bitti: ms <= 0,
    gun: Math.floor(t / 86400000),
    saat: Math.floor((t % 86400000) / 3600000),
    dk: Math.floor((t % 3600000) / 60000),
    sn: Math.floor((t % 60000) / 1000),
  }
}

export function sayacMetni(k) {
  const p = (n) => String(n).padStart(2, '0')
  if (k.gun > 0) return `${k.gun}g ${p(k.saat)}:${p(k.dk)}:${p(k.sn)}`
  return `${p(k.saat)}:${p(k.dk)}:${p(k.sn)}`
}

export function kisaTarih(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString('tr-TR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export const bekle = (ms) => new Promise((r) => setTimeout(r, ms))

/* ------------------------------ GÜVENLİK ------------------------------ */

export function esc(metin) {
  return String(metin ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/* ------------------------------- BİLDİRİM ------------------------------- */

let toastZaman;

export function bildir(mesaj, tip = 'bilgi') {
  let kap = document.getElementById('toast-alani')
  if (!kap) {
    kap = document.createElement('div')
    kap.id = 'toast-alani'
    document.body.appendChild(kap)
  }
  const el = document.createElement('div')
  el.className = `toast toast-${tip}`
  el.textContent = mesaj
  kap.appendChild(el)
  requestAnimationFrame(() => el.classList.add('goster'))

  clearTimeout(toastZaman)
  toastZaman = setTimeout(() => {
    el.classList.remove('goster')
    setTimeout(() => el.remove(), 300)
  }, 2600)
}

/* ------------------------------- KOPYALA ------------------------------- */

export async function kopyala(metin) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(metin)
      return true
    }
    const alan = document.createElement('textarea')
    alan.value = metin
    alan.style.position = 'fixed'
    alan.style.opacity = '0'
    document.body.appendChild(alan)
    alan.select()
    const ok = document.execCommand('copy')
    alan.remove()
    return ok
  } catch {
    return false
  }
}

/* ------------------------------- KONFETİ ------------------------------- */

export function konfeti(adet = 90) {
  const renkler = ['#a78bfa', '#22d3ee', '#fbbf24', '#f472b6', '#34d399', '#f87171']
  const kap = document.createElement('div')
  kap.className = 'konfeti-alani'
  document.body.appendChild(kap)

  for (let i = 0; i < adet; i++) {
    const p = document.createElement('i')
    p.style.left = Math.random() * 100 + 'vw'
    p.style.background = renkler[Math.floor(Math.random() * renkler.length)]
    p.style.animationDelay = Math.random() * 0.6 + 's'
    p.style.animationDuration = 2.2 + Math.random() * 1.8 + 's'
    p.style.width = 6 + Math.random() * 6 + 'px'
    p.style.height = 10 + Math.random() * 8 + 'px'
    p.style.transform = `rotate(${Math.random() * 360}deg)`
    kap.appendChild(p)
  }

  setTimeout(() => kap.remove(), 4600)
}

/* ------------------------- KOD GİRDİ BİÇİMLENDİR ------------------------- */

export function kodBicimle(deger) {
  const temiz = String(deger).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
  return temiz.length > 4 ? `${temiz.slice(0, 4)}-${temiz.slice(4)}` : temiz
}

export function sureDakikayaCevir(deger, birim) {
  const n = Number(deger)
  if (!Number.isFinite(n) || n <= 0) return 0
  const carpan = birim === 'gun' ? 1440 : birim === 'saat' ? 60 : 1
  return Math.round(n * carpan)
}
