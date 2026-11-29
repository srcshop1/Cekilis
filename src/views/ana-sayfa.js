import { cekilisleriGetir } from '../lib/api.js'
import { esc, kalanSure, sayacMetni, url, YAPI_ZAMANI } from '../lib/utils.js'

export async function anaSayfa(el) {
  el.innerHTML = `
    <div class="sayfa">
      <header class="marka-bar">
        <a href="${url('/')}" data-link class="marka">
          <span class="marka-ikon">🎉</span>
          <span class="marka-ad">Çekiliş</span>
        </a>
        <a href="${url('/yetkili')}" data-link class="mini-link">Yetkili</a>
      </header>

      <section class="hero">
        <h1>Şansını dene</h1>
        <p>Yetkiliden aldığın kodu gir, çarkın senin için dönmesini bekle.</p>
      </section>

      <section class="bolum">
        <div class="bolum-ust">
          <h2 class="bolum-baslik">Çekilişler</h2>
          <span class="bolum-alt" id="liste-durum"></span>
        </div>
        <div id="liste" class="kart-izgara">
          <div class="iskelet cam"></div>
        </div>
      </section>

      <p class="surum">yapı: ${YAPI_ZAMANI}</p>
    </div>
  `

  const liste = el.querySelector('#liste')
  const durum = el.querySelector('#liste-durum')
  let veri = []
  let yukleniyor = false
  let durdu = false

  async function yukle(sessiz = false) {
    if (yukleniyor || durdu) return
    yukleniyor = true
    if (!sessiz) durum.textContent = 'yükleniyor…'
    try {
      veri = await cekilisleriGetir()
      ciz()
      durum.textContent = veri.length ? `${veri.length} çekiliş` : ''
    } catch (e) {
      durum.textContent = ''
      const kurulumMu = e?.kod === 'KURULUM'
      liste.innerHTML = `
        <div class="bos-durum cam hata-durum">
          <div class="bos-ikon">⚠️</div>
          <h3>${kurulumMu ? 'Kurulum eksik' : 'Verilere ulaşılamadı'}</h3>
          <p>${esc(e.message)}</p>
          ${
            kurulumMu
              ? `<a class="btn btn-birincil btn-kucuk" href="${url('/kurulum.sql')}" target="_blank" rel="noreferrer">
                   Kurulum SQL'ini aç
                 </a>`
              : '<a class="btn btn-ikincil btn-kucuk" href="${url('/')}" data-link>Tekrar dene</a>'
          }
        </div>`
    } finally {
      yukleniyor = false
    }
  }

  function kartHtml(c) {
    const bitti = c.bitti === true
    const k = kalanSure(c.bitis)
    return `
      <article class="cekilis-kart cam ${bitti ? 'kart-bitti' : 'kart-aktif'}">
        <div class="kart-ust">
          <span class="durum ${bitti ? 'durum-bitti' : 'durum-aktif'}">
            ${bitti ? 'Bitti' : '● Aktif'}
          </span>
          <span class="kisi-sayi">👥 <b>${c.katilimci_sayisi ?? 0}</b> katılımcı</span>
        </div>
        <h3 class="kart-baslik">${esc(c.baslik)}</h3>
        ${c.aciklama ? `<p class="kart-aciklama">${esc(c.aciklama)}</p>` : ''}
        <div class="kart-alt">
          <div class="kart-sayac">
            <span class="etiket">${bitti ? 'Durum' : 'Kalan süre'}</span>
            <span class="deger mono" data-bitis="${c.bitis}">
              ${bitti ? 'Sona erdi' : sayacMetni(k)}
            </span>
          </div>
          <a class="btn ${bitti ? 'btn-ikincil' : 'btn-birincil'}" href="${url(`/c/${c.id}`)}" data-link>
            ${bitti ? 'Sonucu gör' : 'Katıl'} <span class="ok">→</span>
          </a>
        </div>
      </article>`
  }

  function ciz() {
    if (!veri.length) {
      liste.innerHTML = `
        <div class="bos-durum cam">
          <div class="bos-ikon">🕓</div>
          <h3>Aktif çekiliş yok</h3>
          <p>Yetkili yeni bir çekiliş başlattığında burada görünecek. Şimdilik beklemede kal.</p>
        </div>`
      return
    }
    const aktifler = veri.filter((c) => !c.bitti)
    const bitenler = veri.filter((c) => c.bitti)
    liste.innerHTML = [...aktifler, ...bitenler].map(kartHtml).join('')
  }

  // saniyelik geri sayım (yeniden render etmeden)
  const sayacZaman = setInterval(() => {
    let durumDegisti = false
    liste.querySelectorAll('[data-bitis]').forEach((span) => {
      const kart = span.closest('.cekilis-kart')
      if (kart?.classList.contains('kart-bitti')) return
      const k = kalanSure(span.dataset.bitis)
      span.textContent = k.bitti ? 'Sona erdi' : sayacMetni(k)
      if (k.bitti) durumDegisti = true
    })
    if (durumDegisti) yukle(true)
  }, 1000)

  const yoklama = setInterval(() => yukle(true), 5000)

  const temizle = () => {
    durdu = true
    clearInterval(sayacZaman)
    clearInterval(yoklama)
  }

  yukle()
  return temizle
}
