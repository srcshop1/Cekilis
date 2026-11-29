import {
  adminBitir,
  adminCekilisGuncelle,
  adminCekilisOlustur,
  adminCekilisSil,
  adminGiris,
  adminKodListele,
  adminKodOlustur,
  adminKodSans,
  adminKodSil,
  adminKodIsaret,
  adminKodlariTemizle,
  cekilisleriGetir,
} from '../lib/api.js'
import {
  bekle,
  bildir,
  esc,
  kalanSure,
  kopyala,
  sayacMetni,
  sureDakikayaCevir,
  url,
} from '../lib/utils.js'

const SIFRE_ANAHTAR = 'cekilis_admin_sifre'

function dialogAc(d) {
  if (typeof d.showModal === 'function') {
    try {
      d.showModal()
      return
    } catch {
      /* yoksay */
    }
  }
  d.setAttribute('open', '')
  d.classList.add('acik')
}

function dialogKapat(d) {
  if (typeof d.close === 'function') {
    try {
      d.close()
      return
    } catch {
      /* yoksay */
    }
  }
  d.removeAttribute('open')
  d.classList.remove('acik')
}

export async function yetkiliSayfasi(el) {
  el.innerHTML = `
    <div class="sayfa">
      <header class="marka-bar">
        <a href="${url('/')}" data-link class="mini-link">← Site</a>
        <span class="marka">
          <span class="marka-ikon">🔐</span>
          <span class="marka-ad">Yetkili Paneli</span>
        </span>
        <button class="mini-link" id="cikis" type="button" style="display:none">Çıkış</button>
      </header>
      <div id="panel"></div>
    </div>
    <dialog id="sans-dialog" class="sans-dialog">
      <form method="dialog" class="sans-form" id="sans-form">
        <h3>Şans Artır</h3>
        <p class="sans-kod mono" id="sans-kod">----</p>
        <p class="sans-ipucu">Bu kodun kazanma şansı yüzde kaç artırılsın? (0–100)</p>
        <div class="sans-girdi-satir">
          <input type="range" id="sans-range" min="0" max="100" value="25" />
          <input type="number" id="sans-sayi" min="0" max="100" value="25" />
          <span class="sans-yuzde">%</span>
        </div>
        <div class="sans-butonlar">
          <button type="button" class="btn btn-ikincil" id="sans-iptal">İptal</button>
          <button type="submit" class="btn btn-birincil">Uygula</button>
        </div>
      </form>
    </dialog>
  `

  const panel = el.querySelector('#panel')
  const cikisBtn = el.querySelector('#cikis')
  const dialog = el.querySelector('#sans-dialog')

  let sifre = sessionStorage.getItem(SIFRE_ANAHTAR) || null
  let seciliId = null
  let cekilisler = []
  let kodlar = []
  let durdu = false
  let dongu = null
  let sansHedef = null

  /* --------------------------------- giriş --------------------------------- */

  function girisEkrani(mesaj = '') {
    panel.innerHTML = `
      <div class="giris-kart cam">
        <div class="giris-ikon">🔒</div>
        <h1>Yetkili Girişi</h1>
        <p class="giris-alt">Panele erişmek için şifreni gir.</p>
        <form id="giris-form" class="giris-form">
          <input type="password" id="giris-sifre" placeholder="Şifre" autocomplete="current-password" />
          <button class="btn btn-birincil" type="submit" id="giris-buton">Giriş Yap</button>
        </form>
        <p class="mesaj mesaj-hata" id="giris-mesaj">${esc(mesaj)}</p>
      </div>`

    const form = panel.querySelector('#giris-form')
    const mesajEl = panel.querySelector('#giris-mesaj')
    form.addEventListener('submit', async (e) => {
      e.preventDefault()
      const deger = panel.querySelector('#giris-sifre').value
      const buton = panel.querySelector('#giris-buton')
      buton.disabled = true
      buton.textContent = 'Kontrol ediliyor…'
      try {
        const sonuc = await adminGiris(deger)
        if (sonuc?.ok) {
          sifre = deger
          sessionStorage.setItem(SIFRE_ANAHTAR, deger)
          paneleGec()
        } else {
          mesajEl.textContent = '❌ Şifre hatalı.'
          buton.disabled = false
          buton.textContent = 'Giriş Yap'
        }
      } catch (err) {
        mesajEl.textContent = `❌ ${err.message}`
        buton.disabled = false
        buton.textContent = 'Giriş Yap'
      }
    })
  }

  /* --------------------------------- panel --------------------------------- */

  function paneleGec() {
    cikisBtn.style.display = ''
    panel.innerHTML = `
      <section class="cam admin-bolum">
        <div class="bolum-ust">
          <h2>Yeni Çekiliş Başlat</h2>
        </div>
        <form id="yeni-form" class="form-izgara">
          <label class="alan">
            <span class="alan-etiket">Çekiliş Başlığı</span>
            <input id="y-baslik" required maxlength="80" placeholder="Örn. Yılbaşı Çekilişi" />
          </label>
          <label class="alan">
            <span class="alan-etiket">Açıklama</span>
            <textarea id="y-aciklama" rows="2" maxlength="300" placeholder="Ödül veya kurallar hakkında kısa bir not"></textarea>
          </label>
          <div class="form-satir">
            <label class="alan">
              <span class="alan-etiket">Kazanan Sayısı</span>
              <input id="y-kazanan" type="number" min="1" max="100" value="1" />
            </label>
            <label class="alan">
              <span class="alan-etiket">Süre</span>
              <input id="y-sure" type="number" min="1" max="100000" value="1" />
            </label>
            <label class="alan">
              <span class="alan-etiket">Birim</span>
              <select id="y-birim">
                <option value="dakika">dakika</option>
                <option value="saat" selected>saat</option>
                <option value="gun">gün</option>
              </select>
            </label>
          </div>
          <button class="btn btn-birincil" type="submit" id="yeni-buton">Çekilişi Başlat</button>
        </form>
      </section>

      <section class="cam admin-bolum">
        <div class="bolum-ust">
          <h2>Çekilişler</h2>
          <span class="bolum-alt" id="a-liste-durum"></span>
        </div>
        <div id="a-liste" class="admin-liste"></div>
      </section>

      <div id="a-detay"></div>
    `

    panel.querySelector('#yeni-form').addEventListener('submit', yeniCekilis)
    yenile(true)
    dongu = setInterval(() => yenile(false), 4000)
  }

  async function yeniCekilis(e) {
    e.preventDefault()
    const buton = panel.querySelector('#yeni-buton')
    const baslik = panel.querySelector('#y-baslik').value.trim()
    const aciklama = panel.querySelector('#y-aciklama').value.trim()
    const kazanan = Number(panel.querySelector('#y-kazanan').value) || 1
    const sure = Number(panel.querySelector('#y-sure').value) || 0
    const birim = panel.querySelector('#y-birim').value
    const sureDk = sureDakikayaCevir(sure, birim)

    if (!baslik) return bildir('Başlık gerekli', 'hata')
    if (sureDk < 1) return bildir('Süre en az 1 dakika olmalı', 'hata')

    buton.disabled = true
    buton.textContent = 'Başlatılıyor…'
    try {
      const sonuc = await adminCekilisOlustur(sifre, {
        baslik,
        aciklama,
        kazananSayisi: kazanan,
        sureDk,
      })
      if (sonuc?.ok) {
        bildir('Çekiliş başlatıldı 🎉', 'basari')
        e.target.reset()
        panel.querySelector('#y-kazanan').value = 1
        panel.querySelector('#y-sure').value = 1
        panel.querySelector('#y-birim').value = 'saat'
        seciliId = sonuc.id
        await yenile(true)
      }
    } catch (err) {
      yetkiKontrol(err)
    } finally {
      buton.disabled = false
      buton.textContent = 'Çekilişi Başlat'
    }
  }

  /* ------------------------------ ortak hata ------------------------------ */

  function yetkiKontrol(err) {
    if (err?.kod === 'YETKI') {
      sessionStorage.removeItem(SIFRE_ANAHTAR)
      sifre = null
      if (dongu) clearInterval(dongu)
      girisEkrani('Oturum geçersizleşti, tekrar giriş yap.')
      return true
    }
    bildir(err?.message || 'Beklenmeyen hata', 'hata')
    return false
  }

  /* --------------------------------- veri --------------------------------- */

  async function yenile(arayuzuCiz = false) {
    if (durdu || !sifre) return
    try {
      cekilisler = await cekilisleriGetir()
      if (!seciliId || !cekilisler.some((c) => c.id === seciliId)) {
        seciliId = cekilisler[0]?.id || null
      }
      cekilisListesiCiz()

      if (!seciliId) {
        panel.querySelector('#a-detay').innerHTML = `
          <div class="cam admin-bolum bos-durum">
            <div class="bos-ikon">📭</div>
            <h3>Henüz çekiliş yok</h3>
            <p>Yukarıdaki formdan ilk çekilişini başlat.</p>
          </div>`
        return
      }

      kodlar = await adminKodListele(sifre, seciliId)

      if (arayuzuCiz) detayCiz()
      else detayGuncelle()
    } catch (err) {
      yetkiKontrol(err)
    }
  }

  function cekilisListesiCiz() {
    const liste = panel.querySelector('#a-liste')
    if (!liste) return
    panel.querySelector('#a-liste-durum').textContent = cekilisler.length
      ? `${cekilisler.length} çekiliş`
      : ''

    if (!cekilisler.length) {
      liste.innerHTML = `<p class="ipucu-mini">Henüz çekiliş oluşturulmadı.</p>`
      return
    }

    liste.innerHTML = cekilisler
      .map(
        (c) => `
      <button type="button" class="cekilis-secim ${c.id === seciliId ? 'secili' : ''}" data-id="${c.id}">
        <span class="cs-ust">
          <span class="durum ${c.bitti ? 'durum-bitti' : 'durum-aktif'}">${c.bitti ? 'Bitti' : '● Aktif'}</span>
          <span class="cs-sayi">👥 ${c.katilimci_sayisi} · 🎟 ${c.toplam_kod}</span>
        </span>
        <span class="cs-baslik">${esc(c.baslik)}</span>
      </button>`
      )
      .join('')

    liste.querySelectorAll('.cekilis-secim').forEach((btn) => {
      btn.addEventListener('click', async () => {
        seciliId = btn.dataset.id
        kodlar = []
        await yenile(true)
      })
    })
  }

  function secili() {
    return cekilisler.find((c) => c.id === seciliId) || null
  }

  function detayCiz() {
    const c = secili()
    const detay = panel.querySelector('#a-detay')
    if (!c) {
      detay.innerHTML = ''
      return
    }

    detay.innerHTML = `
      <section class="cam admin-bolum" id="d-ozet">
        <div class="d-ust">
          <h2 id="d-baslik">${esc(c.baslik)}</h2>
          <span class="durum ${c.bitti ? 'durum-bitti' : 'durum-aktif'}" id="d-durum">
            ${c.bitti ? 'Bitti' : '● Aktif'}
          </span>
        </div>
        ${c.aciklama ? `<p class="d-aciklama">${esc(c.aciklama)}</p>` : ''}

        <div class="istatistik">
          <div class="stat">
            <span class="stat-deger" id="d-katilimci">${c.katilimci_sayisi}</span>
            <span class="stat-etiket">Katılımcı</span>
          </div>
          <div class="stat stat-buyuk">
            <span class="stat-deger mono" id="d-sayac">--:--:--</span>
            <span class="stat-etiket">Kalan süre</span>
          </div>
          <div class="stat">
            <span class="stat-deger" id="d-kazanan">${c.kazanan_sayisi}</span>
            <span class="stat-etiket">Kazanan</span>
          </div>
          <div class="stat">
            <span class="stat-deger" id="d-kod">${c.toplam_kod}</span>
            <span class="stat-etiket">Kod</span>
          </div>
        </div>

        <div class="d-butonlar">
          <button class="btn btn-ikincil" id="d-duzenle" type="button">Ayarları Düzenle</button>
          ${
            c.bitti
              ? `<button class="btn btn-ikincil" id="d-sonuc" type="button">Sonucu Gör</button>`
              : `<button class="btn btn-tehlike" id="d-bitir" type="button">Çekilişi Şimdi Bitir</button>`
          }
          <button class="btn btn-tehlike-ince" id="d-sil" type="button">Çekilişi Sil</button>
        </div>

        <div id="d-kazananlar"></div>

        <form id="d-form" class="form-izgara gizli">
          <label class="alan">
            <span class="alan-etiket">Başlık</span>
            <input id="d-baslik-girdi" value="${esc(c.baslik)}" maxlength="80" />
          </label>
          <label class="alan">
            <span class="alan-etiket">Açıklama</span>
            <textarea id="d-aciklama-girdi" rows="2" maxlength="300">${esc(c.aciklama || '')}</textarea>
          </label>
          <div class="form-satir">
            <label class="alan">
              <span class="alan-etiket">Kazanan Sayısı</span>
              <input id="d-kazanan-girdi" type="number" min="1" max="100" value="${c.kazanan_sayisi}" />
            </label>
            <label class="alan">
              <span class="alan-etiket">Süreyi Sıfırla</span>
              <input id="d-sure-girdi" type="number" min="1" max="100000" placeholder="değişmesin" />
            </label>
            <label class="alan">
              <span class="alan-etiket">Birim</span>
              <select id="d-birim-girdi">
                <option value="dakika">dakika</option>
                <option value="saat" selected>saat</option>
                <option value="gun">gün</option>
              </select>
            </label>
          </div>
          <div class="form-butonlar">
            <button class="btn btn-birincil" type="submit" id="d-kaydet">Kaydet</button>
            <button class="btn btn-ikincil" type="button" id="d-iptal">Vazgeç</button>
          </div>
        </form>
      </section>

      <section class="cam admin-bolum" id="d-kodlar">
        <div class="bolum-ust">
          <h2>Kodlar</h2>
          <span class="bolum-alt" id="kod-ozet"></span>
        </div>

        <form id="kod-uret-form" class="kod-uret">
          <input type="number" id="kod-adet" min="1" max="100" value="10" />
          <button class="btn btn-birincil" type="submit" id="kod-uret-btn">Kod Oluştur</button>
          <span class="ipucu-mini">tek seferde en fazla 100</span>
        </form>

        <div class="kod-araclar">
          <input id="kod-ara" class="kod-ara" placeholder="Kod ara…" autocomplete="off" />
          <button class="btn btn-ikincil btn-kucuk" id="kopyala-hepsi" type="button">Tüm boş kodları kopyala</button>
          <button class="btn btn-tehlike-ince btn-kucuk" id="kod-temizle" type="button">Tüm kodları sil</button>
        </div>

        <div id="kod-liste" class="kod-liste"></div>
      </section>
    `

    detayOlaylari()
    detayGuncelle()
    kodlariCiz()
  }

  function detayGuncelle() {
    const c = secili()
    if (!c) return
    const ozet = panel.querySelector('#d-ozet')
    if (!ozet) return

    const k = kalanSure(c.bitis)
    const bitti = c.bitti || k.bitti

    const sayac = panel.querySelector('#d-sayac')
    if (sayac) {
      sayac.textContent = bitti ? 'Sona erdi' : sayacMetni(k)
      sayac.classList.toggle('sayac-uyari', !bitti && k.ms < 60000)
    }
    const set = (sel, deger) => {
      const n = panel.querySelector(sel)
      if (n) n.textContent = deger
    }
    set('#d-katilimci', c.katilimci_sayisi)
    set('#d-kazanan', c.kazanan_sayisi)
    set('#d-kod', c.toplam_kod)

    const durum = panel.querySelector('#d-durum')
    if (durum) {
      durum.className = `durum ${bitti ? 'durum-bitti' : 'durum-aktif'}`
      durum.textContent = bitti ? 'Bitti' : '● Aktif'
    }

    // çekiliş bittiyse sonuç paneli
    const kazananlarEl = panel.querySelector('#d-kazananlar')
    if (kazananlarEl) {
      const liste = Array.isArray(c.kazananlar) ? c.kazananlar : []
      kazananlarEl.innerHTML =
        bitti && liste.length
          ? `<div class="sonuc-kutu">
               <span class="sonuc-etiket">🏆 Kazananlar</span>
               <div class="sonuc-liste">${liste
                 .map((kod) => `<span class="sonuc-kod mono">${esc(kod)}</span>`)
                 .join('')}</div>
             </div>`
          : bitti && c.katilimci_sayisi === 0
            ? `<p class="ipucu-mini">Katılımcı olmadığı için kazanan belirlenemedi.</p>`
            : ''
    }

    kodlariCiz()
  }

  function detayOlaylari() {
    const detay = panel.querySelector('#a-detay')

    detay.querySelector('#d-duzenle')?.addEventListener('click', () => {
      detay.querySelector('#d-form').classList.toggle('gizli')
    })
    detay.querySelector('#d-iptal')?.addEventListener('click', () => {
      detay.querySelector('#d-form').classList.add('gizli')
    })

    detay.querySelector('#d-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const alanlar = {
        baslik: detay.querySelector('#d-baslik-girdi').value.trim(),
        aciklama: detay.querySelector('#d-aciklama-girdi').value,
        kazanan_sayisi: Number(detay.querySelector('#d-kazanan-girdi').value) || 1,
      }
      const sure = Number(detay.querySelector('#d-sure-girdi').value)
      if (sure > 0) {
        alanlar.sure_dk = sureDakikayaCevir(sure, detay.querySelector('#d-birim-girdi').value)
      }
      try {
        await adminCekilisGuncelle(sifre, seciliId, alanlar)
        bildir('Ayarlar güncellendi', 'basari')
        detay.querySelector('#d-form').classList.add('gizli')
        await yenile(true)
      } catch (err) {
        yetkiKontrol(err)
      }
    })

    detay.querySelector('#d-bitir')?.addEventListener('click', async () => {
      if (!confirm('Çekilişi şimdi bitirmek istediğine emin misin? Katılım kapanacak ve kazananlar belirlenecek.')) return
      try {
        await adminBitir(sifre, seciliId)
        bildir('Çekiliş bitirildi, kazananlar belirlendi 🏆', 'basari')
        await yenile(true)
      } catch (err) {
        yetkiKontrol(err)
      }
    })

    detay.querySelector('#d-sonuc')?.addEventListener('click', () => {
      location.href = url(`/c/${seciliId}`)
    })

    detay.querySelector('#d-sil')?.addEventListener('click', async () => {
      if (!confirm('Bu çekiliş ve tüm kodları kalıcı olarak silinecek. Emin misin?')) return
      try {
        await adminCekilisSil(sifre, seciliId)
        bildir('Çekiliş silindi', 'bilgi')
        seciliId = null
        await yenile(true)
      } catch (err) {
        yetkiKontrol(err)
      }
    })

    detay.querySelector('#kod-uret-form').addEventListener('submit', async (e) => {
      e.preventDefault()
      const adet = Number(detay.querySelector('#kod-adet').value)
      if (!(adet >= 1 && adet <= 100)) {
        bildir('1 ile 100 arasında bir sayı gir', 'hata')
        return
      }
      const btn = detay.querySelector('#kod-uret-btn')
      btn.disabled = true
      btn.textContent = 'Oluşturuluyor…'
      try {
        const sonuc = await adminKodOlustur(sifre, seciliId, adet)
        bildir(`${sonuc?.adet ?? adet} kod oluşturuldu`, 'basari')
        await yenile(false)
        await yenile(true)
      } catch (err) {
        yetkiKontrol(err)
      } finally {
        btn.disabled = false
        btn.textContent = 'Kod Oluştur'
      }
    })

    detay.querySelector('#kod-temizle').addEventListener('click', async () => {
      if (!confirm('Çekilişin TÜM kodları silinecek (kullanılmış olanlar dahil). Emin misin?')) return
      try {
        const r = await adminKodlariTemizle(sifre, seciliId)
        bildir(`${r?.silinen ?? 0} kod silindi`, 'bilgi')
        await yenile(true)
      } catch (err) {
        yetkiKontrol(err)
      }
    })

    detay.querySelector('#kopyala-hepsi').addEventListener('click', async () => {
      const bosKodlar = kodlar.filter((k) => !k.kullanildi).map((k) => k.kod)
      if (!bosKodlar.length) return bildir('Kopyalanacak boş kod yok', 'hata')
      const ok = await kopyala(bosKodlar.join('\n'))
      bildir(ok ? `${bosKodlar.length} kod kopyalandı` : 'Kopyalanamadı', ok ? 'basari' : 'hata')
    })

    detay.querySelector('#kod-ara').addEventListener('input', kodlariCiz)
  }

  /* --------------------------------- kodlar -------------------------------- */

  function kodlariCiz() {
    const liste = panel.querySelector('#kod-liste')
    if (!liste) return

    const ara = (panel.querySelector('#kod-ara')?.value || '').trim().toUpperCase()
    const filtreli = ara ? kodlar.filter((k) => k.kod.includes(ara)) : kodlar

    const kullanilan = kodlar.filter((k) => k.kullanildi).length
    const ozet = panel.querySelector('#kod-ozet')
    if (ozet) {
      ozet.textContent = kodlar.length
        ? `${kodlar.length} kod · ${kullanilan} kullanıldı · ${kodlar.length - kullanilan} boşta`
        : ''
    }

    if (!kodlar.length) {
      liste.innerHTML = `<p class="ipucu-mini">Henüz kod oluşturulmadı. Yukarıdan adet girip "Kod Oluştur"a bas.</p>`
      return
    }

    liste.innerHTML = filtreli
      .map(
        (k) => `
      <div class="kod-satir ${k.kullanildi ? 'kullanildi' : ''} ${k.isaretli ? 'cizili' : ''}" data-id="${k.id}">
        <label class="kutu" title="İşaretle (sadece üstünü çizer)">
          <input type="checkbox" data-isaret ${k.isaretli ? 'checked' : ''} />
          <span class="kutu-gorsel"></span>
        </label>
        <span class="kod-metin mono">${esc(k.kod)}</span>
        <span class="rozetler">
          ${
            k.kullanildi
              ? `<span class="rozet rozet-kullanildi">kullanıldı</span>`
              : `<span class="rozet rozet-bos">boşta</span>`
          }
          ${k.sans_artis > 0 ? `<span class="rozet rozet-sans">+%${k.sans_artis}</span>` : ''}
        </span>
        <span class="kod-eylemler">
          <button type="button" class="ikon-btn" data-kopyala title="Kopyala">⧉</button>
          <button type="button" class="ikon-btn" data-sans title="Şansı artır">🎲</button>
          <button type="button" class="ikon-btn ikon-tehlike" data-sil title="Sil">🗑</button>
        </span>
      </div>`
      )
      .join('')

    if (!filtreli.length) {
      liste.innerHTML = `<p class="ipucu-mini">"${esc(ara)}" ile eşleşen kod yok.</p>`
    }
  }

  panel.addEventListener('click', async (e) => {
    const satir = e.target.closest('.kod-satir')
    if (!satir) return
    const kodId = satir.dataset.id
    const kayit = kodlar.find((k) => k.id === kodId)
    if (!kayit) return

    if (e.target.closest('[data-kopyala]')) {
      const ok = await kopyala(kayit.kod)
      bildir(ok ? `${kayit.kod} kopyalandı` : 'Kopyalanamadı', ok ? 'basari' : 'hata')
      return
    }

    if (e.target.closest('[data-sil]')) {
      if (!confirm(`${kayit.kod} kodu silinsin mi?`)) return
      try {
        await adminKodSil(sifre, kodId)
        bildir('Kod silindi', 'bilgi')
        await yenile(false)
      } catch (err) {
        yetkiKontrol(err)
      }
      return
    }

    if (e.target.closest('[data-sans]')) {
      sansHedef = kayit
      dialog.querySelector('#sans-kod').textContent = kayit.kod
      const baslangic = kayit.sans_artis || 0
      dialog.querySelector('#sans-sayi').value = baslangic
      dialog.querySelector('#sans-range').value = baslangic
      dialogAc(dialog)
    }
  })

  panel.addEventListener('change', async (e) => {
    const kutu = e.target.closest('input[data-isaret]')
    if (!kutu) return
    const satir = kutu.closest('.kod-satir')
    const kayit = kodlar.find((k) => k.id === satir.dataset.id)
    if (!kayit) return
    const yeni = kutu.checked
    satir.classList.toggle('cizili', yeni)
    kayit.isaretli = yeni
    try {
      await adminKodIsaret(sifre, kayit.id, yeni)
    } catch (err) {
      yetkiKontrol(err)
    }
  })

  /* ------------------------------ şans dialogu ----------------------------- */

  const range = dialog.querySelector('#sans-range')
  const sayi = dialog.querySelector('#sans-sayi')
  range.addEventListener('input', () => (sayi.value = range.value))
  sayi.addEventListener('input', () => (range.value = sayi.value))
  dialog.querySelector('#sans-iptal').addEventListener('click', () => dialogKapat(dialog))

  dialog.querySelector('#sans-form').addEventListener('submit', async (e) => {
    e.preventDefault()
    if (!sansHedef) return
    let deger = Number(sayi.value)
    if (!Number.isFinite(deger)) deger = 0
    deger = Math.max(0, Math.min(100, Math.round(deger)))
    dialogKapat(dialog)
    try {
      await adminKodSans(sifre, sansHedef.id, deger)
      bildir(deger ? `Şans +%${deger} olarak ayarlandı` : 'Şans artışı kaldırıldı', 'basari')
      await yenile(false)
    } catch (err) {
      yetkiKontrol(err)
    }
  })

  /* --------------------------------- çıkış --------------------------------- */

  cikisBtn.addEventListener('click', () => {
    sessionStorage.removeItem(SIFRE_ANAHTAR)
    sifre = null
    if (dongu) clearInterval(dongu)
    cikisBtn.style.display = 'none'
    girisEkrani()
  })

  /* --------------------------------- başla --------------------------------- */

  const sayacDongu = setInterval(() => {
    const c = secili()
    const sayac = panel.querySelector('#d-sayac')
    if (!c || !sayac) return
    const k = kalanSure(c.bitis)
    sayac.textContent = c.bitti ? 'Sona erdi' : sayacMetni(k)
  }, 500)

  if (sifre) {
    try {
      const sonuc = await adminGiris(sifre)
      if (sonuc?.ok) paneleGec()
      else {
        sessionStorage.removeItem(SIFRE_ANAHTAR)
        sifre = null
        girisEkrani()
      }
    } catch (err) {
      girisEkrani(err.kod === 'KURULUM' ? err.message : '')
    }
  } else {
    girisEkrani()
  }

  await bekle(0)

  return () => {
    durdu = true
    if (dongu) clearInterval(dongu)
    clearInterval(sayacDongu)
  }
}
