import { cekilisGetir, katilimcilariGetir, katil, kazananlariHesapla } from '../lib/api.js'
import { Cark } from '../components/cark.js'
import {
  bekle,
  bildir,
  esc,
  kalanSure,
  kodBicimle,
  konfeti,
  sayacMetni,
  url,
} from '../lib/utils.js'

const katilimAnahtari = (id) => `cekilis_katildi_${id}`

export async function cekilisSayfasi(el, { id }) {
  el.innerHTML = `
    <div class="sayfa">
      <header class="marka-bar">
        <a href="${url('/')}" data-link class="mini-link">← Çekilişler</a>
        <a href="${url('/')}" data-link class="marka">
          <span class="marka-ikon">🎉</span>
          <span class="marka-ad">Çekiliş</span>
        </a>
        <a href="${url('/yetkili')}" data-link class="mini-link">Yetkili</a>
      </header>

      <section class="cekilis-baslik-kart cam">
        <div class="cb-ust">
          <span id="durum-rozet" class="durum durum-aktif">● Aktif</span>
          <span class="cb-kazanan-sayi" id="kazanan-sayi"></span>
        </div>
        <h1 id="baslik" class="cb-baslik">Yükleniyor…</h1>
        <p id="aciklama" class="cb-aciklama"></p>

        <div class="istatistik">
          <div class="stat">
            <span class="stat-deger" id="katilimci-sayi">0</span>
            <span class="stat-etiket">Katılımcı</span>
          </div>
          <div class="stat stat-buyuk">
            <span class="stat-deger mono" id="sayac">--:--:--</span>
            <span class="stat-etiket" id="sayac-etiket">Kalan süre</span>
          </div>
          <div class="stat">
            <span class="stat-deger" id="kod-sayisi">0</span>
            <span class="stat-etiket">Verilen kod</span>
          </div>
        </div>
      </section>

      <section class="katilim-kart cam" id="katilim-kart">
        <div class="katilim-ic">
          <div>
            <h2 class="kk-baslik">Kodunla katıl</h2>
            <p class="kk-ipucu">Yetkiliden aldığın tek kullanımlık kodu gir. Her kod yalnızca 1 kez geçerlidir.</p>
          </div>
          <form id="katil-form" class="kod-form">
            <input
              id="kod-girdi"
              class="kod-girdi mono"
              placeholder="XXXX-XXXX"
              maxlength="9"
              autocomplete="off"
              autocapitalize="characters"
              spellcheck="false"
              inputmode="text"
            />
            <button type="submit" class="btn btn-birincil" id="katil-buton">Katıl</button>
          </form>
          <p id="katil-mesaj" class="mesaj"></p>
        </div>
      </section>

      <section class="cark-kart cam">
        <div class="cark-ust">
          <h2 class="cark-baslik">Canlı Çark</h2>
          <span class="canli"><i></i> canlı</span>
        </div>
        <div class="cark-kap">
          <div class="cark-isik"></div>
          <canvas id="cark"></canvas>
        </div>
        <p class="cark-alt" id="cark-alt">Katılımcılar çarka eklendikçe burada görünür.</p>
      </section>
    </div>

    <div class="kazanan-katman gizli" id="kazanan-katman">
      <div class="kazanan-kutu cam">
        <div class="kazanan-tas">🏆</div>
        <p class="kazanan-etiket" id="kazanan-etiket">Kazanan</p>
        <p class="kazanan-kod mono" id="kazanan-kod">----</p>
        <p class="kazanan-mesaj" id="kazanan-mesaj">
          Bu koda sahip olan kişi yetkiliyle iletişime geçsin.
        </p>
        <div class="kazanan-liste" id="kazanan-liste"></div>
        <div class="kazanan-butonlar">
          <button class="btn btn-birincil" id="tekrar-oynat">Tekrar oynat</button>
          <a class="btn btn-ikincil" href="${url('/')}" data-link>Kapat</a>
        </div>
      </div>
    </div>
  `

  const $ = (s) => el.querySelector(s)
  const cark = new Cark($('#cark'))

  let durdu = false
  let veri = null
  let katilimcilar = []
  let yukleniyor = false
  let sonOynatilan = null
  let calisiyor = false
  let sonKazananlar = []

  const katman = $('#kazanan-katman')

  /* --------------------------- çizim yardımcıları --------------------------- */

  function carkGuncelle() {
    const segments = katilimcilar.map((k) => ({
      kod: k.kod,
      agirlik: Number(k.agirlik) || 1,
      sans_artis: Number(k.sans_artis) || 0,
    }))
    cark.ayarla(segments, sonKazananlar)

    $('#katilimci-sayi').textContent = segments.length
    $('#cark-alt').textContent = segments.length
      ? `${segments.length} katılımcı çarkta.`
      : 'Henüz kimse katılmadı — ilk kodu sen gir!'
  }

  function ustBilgiCiz() {
    if (!veri) return
    const k = kalanSure(veri.bitis)
    const bitti = veri.bitti === true || k.bitti

    $('#baslik').textContent = veri.baslik
    $('#aciklama').textContent = veri.aciklama || ''
    $('#aciklama').style.display = veri.aciklama ? '' : 'none'

    const rozet = $('#durum-rozet')
    rozet.className = `durum ${bitti ? 'durum-bitti' : 'durum-aktif'}`
    rozet.textContent = bitti ? 'Sona erdi' : '● Aktif'

    $('#kazanan-sayi').textContent =
      veri.kazanan_sayisi > 1 ? `🏆 ${veri.kazanan_sayisi} kazanan` : '🏆 1 kazanan'
    $('#kod-sayisi').textContent = veri.toplam_kod ?? 0

    const kart = $('#katilim-kart')
    if (bitti) {
      kart.classList.add('kart-kapali')
      $('#kod-girdi').disabled = true
      $('#katil-buton').disabled = true
      if (!$('#katil-mesaj').textContent) {
        $('#katil-mesaj').textContent = 'Süre doldu, katılım kapandı.'
        $('#katil-mesaj').className = 'mesaj mesaj-not'
      }
      $('#sayac-etiket').textContent = 'Süre doldu'
    } else {
      kart.classList.remove('kart-kapali')
      $('#kod-girdi').disabled = false
      $('#katil-buton').disabled = false
    }
  }

  function sayacGuncelle() {
    if (!veri) return
    const k = kalanSure(veri.bitis)
    const el = $('#sayac')
    el.textContent = sayacMetni(k)
    el.classList.toggle('sayac-uyari', !k.bitti && k.ms < 60000)
    if (k.bitti && !veri.bitti) {
      veri.bitti = true
      ustBilgiCiz()
      yukle()
    }
  }

  /* ------------------------------- kazananlar ------------------------------- */

  function kazananKartlari(liste) {
    if (liste.length <= 1) return ''
    return `<div class="kk-liste-baslik">Tüm kazananlar</div>
      <ol class="kk-liste">
        ${liste.map((kod) => `<li class="mono">${esc(kod)}</li>`).join('')}
      </ol>`
  }

  function kazananGoster(kod, sira, toplam, liste) {
    katman.classList.remove('gizli')
    $('#kazanan-etiket').textContent = toplam > 1 ? `Kazanan ${sira + 1} / ${toplam}` : 'Kazanan Kod'
    $('#kazanan-kod').textContent = kod
    $('#kazanan-mesaj').textContent =
      'Bu koda sahip olan kişi yetkiliyle iletişime geçip ödülünü alsın.'
    $('#kazanan-liste').innerHTML = kazananKartlari(liste.slice(0, sira + 1))
    $('#tekrar-oynat').style.display = sira === toplam - 1 ? '' : 'none'
  }

  async function sonuclariOynat() {
    if (calisiyor || !veri) return
    if (!Array.isArray(sonKazananlar) || sonKazananlar.length === 0) return
    if (katilimcilar.length === 0) return

    calisiyor = true
    $('#cark-alt').textContent = 'Çekiliş sona erdi — çark dönüyor…'

    const liste = sonKazananlar
    for (let i = 0; i < liste.length; i++) {
      const kod = liste[i]
      katman.classList.add('gizli')
      await bekle(350)
      const dondu = await cark.dondur(kod, 5200)
      if (!dondu) {
        // kod çarkta yok (silinmiş olabilir) → animasyonsuz göster
        await bekle(400)
      }
      kazananGoster(kod, i, liste.length, liste)
      konfeti()
      await bekle(liste.length > 1 && i < liste.length - 1 ? 3400 : 600)
    }

    $('#cark-alt').textContent = 'Çekiliş sona erdi. Kazananlar yukarıda.'
    calisiyor = false
  }

  /* --------------------------------- veri --------------------------------- */

  async function yukle(sessiz = false) {
    if (yukleniyor || durdu) return
    yukleniyor = true
    try {
      const yeni = await cekilisGetir(id)
      if (!yeni) {
        el.innerHTML = `<div class="sayfa"><div class="cam hata-kart">
          <h2>Çekiliş bulunamadı</h2>
          <p>Bu çekiliş silinmiş veya bağlantı hatalı olabilir.</p>
          <a class="btn btn-ikincil" href="${url('/')}" data-link>Ana sayfaya dön</a>
        </div></div>`
        durdu = true
        return
      }
      veri = yeni
      katilimcilar = await katilimcilariGetir(id)

      // süre bittiyse kazananları sunucudan iste (idempotent)
      if (veri.bitti && katilimcilar.length > 0) {
        try {
          const sonuc = await kazananlariHesapla(id)
          if (sonuc?.ok && Array.isArray(sonuc.kazananlar)) {
            veri.kazananlar = sonuc.kazananlar
          }
        } catch {
          /* sessiz geç */
        }
      }

      sonKazananlar = Array.isArray(veri.kazananlar) ? veri.kazananlar : []

      ustBilgiCiz()
      sayacGuncelle()
      carkGuncelle()

      if (veri.bitti && katilimcilar.length === 0) {
        $('#cark-alt').textContent = 'Çekilişe hiç katılımcı olmadı, kazanan belirlenemedi.'
      }

      const imza = sonKazananlar.join('|')
      if (imza && imza !== sonOynatilan && !calisiyor) {
        sonOynatilan = imza
        sonuclariOynat()
      }
    } catch (e) {
      if (!sessiz) bildir(e.message, 'hata')
    } finally {
      yukleniyor = false
    }
  }

  /* --------------------------------- katılım -------------------------------- */

  const girdi = $('#kod-girdi')
  girdi.addEventListener('input', () => {
    const imlecSonda = girdi.selectionStart === girdi.value.length
    girdi.value = kodBicimle(girdi.value)
    if (imlecSonda) girdi.setSelectionRange(girdi.value.length, girdi.value.length)
  })

  $('#katil-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    const mesaj = $('#katil-mesaj')
    const kod = girdi.value.trim()
    if (kod.replace(/[^A-Z0-9]/g, '').length < 8) {
      mesaj.className = 'mesaj mesaj-hata'
      mesaj.textContent = 'Kod 8 karakter olmalı (örn. ABCD-1234).'
      return
    }

    const buton = $('#katil-buton')
    buton.disabled = true
    buton.textContent = 'Katılıyor…'
    mesaj.className = 'mesaj'
    mesaj.textContent = ''

    try {
      const sonuc = await katil(kod, id)
      if (sonuc?.ok) {
        mesaj.className = 'mesaj mesaj-basari'
        mesaj.textContent = `🎉 ${sonuc.mesaj} Kodun: ${sonuc.kod}`
        localStorage.setItem(katilimAnahtari(id), sonuc.kod)
        girdi.value = ''
        konfeti()
        bildir('Çekilişe katıldın!', 'basari')
        await yukle(true)
      } else {
        mesaj.className = 'mesaj mesaj-hata'
        mesaj.textContent = `❌ ${sonuc?.mesaj || 'Kod kabul edilmedi.'}`
      }
    } catch (err) {
      mesaj.className = 'mesaj mesaj-hata'
      mesaj.textContent = `❌ ${err.message}`
    } finally {
      buton.disabled = false
      buton.textContent = 'Katıl'
    }
  })

  // daha önce katıldıysa hatırlat
  const eskiKod = localStorage.getItem(katilimAnahtari(id))
  if (eskiKod) {
    const mesaj = $('#katil-mesaj')
    mesaj.className = 'mesaj mesaj-not'
    mesaj.textContent = `Bu çekilişe ${eskiKod} koduyla katıldın. Başka bir kodun varsa yine girebilirsin.`
  }

  $('#tekrar-oynat').addEventListener('click', () => {
    sonOynatilan = null
    sonuclariOynat()
  })

  /* -------------------------------- döngüler -------------------------------- */

  const saniyeDongu = setInterval(sayacGuncelle, 500)
  const yoklamaDongu = setInterval(() => yukle(true), 2200)

  await yukle()

  return () => {
    durdu = true
    clearInterval(saniyeDongu)
    clearInterval(yoklamaDongu)
    cark.yokEt()
  }
}
