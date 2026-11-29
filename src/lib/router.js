import { TABAN } from './utils.js'

const rotalar = []
let temizlikFn = null

function desenCevir(desen) {
  const anahtarlar = []
  const parcalar = desen
    .replace(/\/+$/, '')
    .split('/')
    .filter(Boolean)

  const govde = parcalar
    .map((p) => {
      if (p.startsWith(':')) {
        anahtarlar.push(p.slice(1))
        return '([^/]+)'
      }
      return p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    })
    .join('/')

  return { re: new RegExp('^/' + govde + '/?$'), anahtarlar }
}

export function rota(desen, isleyici) {
  const { re, anahtarlar } = desenCevir(desen)
  rotalar.push({ re, anahtarlar, isleyici })
}

export async function git(yol, { degistir = false } = {}) {
  const hedef = `${TABAN}${yol.startsWith('/') ? yol : '/' + yol}`
  if (degistir) history.replaceState({}, '', hedef)
  else history.pushState({}, '', hedef)
  await ciz()
}

export async function ciz() {
  let ham = location.pathname
  if (TABAN && ham.startsWith(TABAN)) ham = ham.slice(TABAN.length)
  const yol = ham.replace(/\/+$/, '') || '/'

  if (typeof temizlikFn === 'function') {
    try {
      temizlikFn()
    } catch {
      /* yoksay */
    }
    temizlikFn = null
  }

  const app = document.getElementById('app')
  app.innerHTML = ''

  for (const r of rotalar) {
    const m = r.re.exec(yol)
    if (!m) continue
    const params = {}
    r.anahtarlar.forEach((ad, i) => (params[ad] = decodeURIComponent(m[i + 1])))
    try {
      temizlikFn = await r.isleyici(app, params)
    } catch (e) {
      console.error(e)
      app.innerHTML = `<div class="sayfa"><div class="cam hata-kart">
        <h2>Bir şeyler ters gitti</h2>
        <p>${e?.message || 'Bilinmeyen hata'}</p>
        <a class="btn btn-ikincil" href="${TABAN}/" data-link>Ana sayfaya dön</a>
      </div></div>`
    }
    window.scrollTo({ top: 0 })
    return
  }

  app.innerHTML = `<div class="sayfa"><div class="cam hata-kart">
    <h2>Sayfa bulunamadı</h2>
    <a class="btn btn-ikincil" href="${TABAN}/" data-link>Ana sayfaya dön</a>
  </div></div>`
}

export function baslat() {
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-link]')
    if (!a) return
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const href = a.getAttribute('href')
    if (!href || !href.startsWith('/')) return
    e.preventDefault()
    let hedef = href
    if (TABAN && hedef.startsWith(TABAN)) hedef = hedef.slice(TABAN.length) || '/'
    git(hedef)
  })

  window.addEventListener('popstate', ciz)
  return ciz()
}
