# Çekiliş 🎉

Kodla katılımlı, canlı çarklı çekiliş sitesi. **Vite + Vanilla JS + Supabase.**

Aktif çekilişi seç → yetkiliden aldığın tek kullanımlık kodu gir → katıl → süre bitince
herkesin ekranında çark döner → kazanan kod açıklanır.

---

## Kurulum (3 adım)

### 1) Supabase şemasını çalıştır

Supabase Dashboard → **SQL Editor** → **New query** → [`supabase/schema.sql`](./supabase/schema.sql)
dosyasının tamamını yapıştır → **Run**.

Bu tek dosya; tabloları, güvenlik kurallarını (RLS), view'ları ve tüm fonksiyonları kurar.
Tekrar çalıştırmak güvenlidir.

### 2) Ortam değişkenleri

```bash
cp .env.example .env
```

`.env` içine Supabase → **Project Settings → API** bölümünden aldığın iki değeri yaz:

```env
VITE_SUPABASE_URL=https://PROJE-REF.supabase.co
VITE_SUPABASE_ANON_KEY=sb_publishable_...
```

### 3) Çalıştır

```bash
npm install
npm run dev
```

---

## Sayfalar

| Adres | Açıklama |
|---|---|
| `/` | Çekiliş seçimi. Aktif çekiliş yoksa "Aktif çekiliş yok" yazar. |
| `/c/:id` | Çekiliş ekranı: kodla katılım, geri sayım, canlı çark, kazananlar |
| `/yetkili` | Yetkili paneli (şifre korumalı) |

---

## Yetkili paneli

Şifre **veritabanında** tutulur (`ayarlar` tablosu, RLS ile tamamen kapalı) ve yalnızca
sunucu tarafında kontrol edilir. Yani şifre JavaScript paketinin içinde **görünmez**.

Değiştirmek için Supabase SQL Editor'de:

```sql
update public.ayarlar set deger = 'yeni-sifre' where anahtar = 'admin_sifre';
```

Panelden yapılabilecekler:

- **Çekiliş başlat** — başlık, açıklama, kazanan sayısı, süre (dakika / saat / gün)
- **Ayarları düzenle** — kazanan sayısını değiştir, süreyi sıfırla, metinleri güncelle
- **Kod oluştur** — tek seferde 1–100 arası rastgele kod (`XXXX-XXXX`)
- **Kod listesi** — kopyala, kutucukla üstünü çiz (kalıcı), şans artır (+%0–100), sil
- **Çekilişi şimdi bitir** — süreyi beklemeden kazananları belirle
- **Tüm kodları sil** — çekiliş bittikten sonra temizlik

---

## Nasıl çalışıyor?

**Kodlar:** `XXXX-XXXX` biçiminde 8 karakter (karıştırılabilecek `0/O/1/I` harfleri yok).
Her kod tek kullanımlık; aynı kodla ikinci katılım veritabanı tarafından reddedilir.
Kullanılmamış kodlar **hiçbir zaman** herkese açık API'den görünmez (RLS + view).

**Şans artırma:** kodun ağırlığı `1 + (yüzde/100)` olur. +%45 → 1.45 kat şans, ve çarktaki
dilimi de aynı oranda büyür. Kazanan seçimi ağırlıklı, tekrarsız (Efraimidis–Spirakis)
algoritmasıyla yapılır; 50.000 denemelik ölçümde beklenen oranlarla birebir uyuşuyor.

**Kazanan belirleme:** süre bitince ilk istek atan istemci kazananları hesaplar ve
veritabanına yazar (`cekilis_kazananlari_hesapla`). Fonksiyon atomiktir: aynı anda 10 kişi
de çağırsa **herkes aynı sonucu** görür. Çark animasyonu bu sonuca doğru döner.

**Yenileme:** giriş sistemi olmadığı için her şey Supabase'de tutulur; sayfa yenilenince
katılımcılar, kodlar, işaretlemeler ve kazananlar kaybolmaz. Arayüz 2–4 saniyede bir
veriyi tazeler, yani başka bir cihazdan katılan kişi sende de görünür.

---

## Veritabanı yapısı

| Nesne | Tür | Erişim |
|---|---|---|
| `cekilisler`, `kodlar`, `ayarlar` | tablo | RLS ile kapalı — doğrudan erişim yok |
| `v_cekilisler` | view | herkes okur (kodlar hariç) |
| `v_katilimcilar` | view | herkes okur — yalnızca **kullanılmış** kodlar |
| `cekilis_katil`, `cekilis_kazananlari_hesapla` | fonksiyon | herkes çağırır |
| `admin_*` | fonksiyon | şifre parametresi doğrulanır |

---

## Yayına alma

### GitHub Pages

Repo'da hazır bir Actions iş akışı var: `.github/workflows/pages.yml`.

**Tek seferlik ayar:** Repo → **Settings → Pages → Build and deployment → Source** →
**GitHub Actions** seç.

Sonrasında her `push` otomatik derlenip yayınlanır:
`https://KULLANICI.github.io/Cekilis/`

> Alt dizinde yayınlandığı için `BASE_PATH=/Cekilis/` ile derlenir; bu iş akışı içinde ayarlı.
> `/yetkili` gibi adresler `404.html` yönlendirmesiyle doğrudan açılır.

### Vercel

1. [vercel.com](https://vercel.com) → **Add New → Project** → `srcshop1/Cekilis` reposunu seç
2. **Environment Variables** kısmına `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` ekle
3. **Deploy**

`vercel.json` içindeki rewrite kuralı `/yetkili` ve `/c/:id` gibi adreslerin doğrudan
açılmasını sağlar. Her `git push` otomatik yeni sürüm yayınlar.

### Sabit sunucu (Nginx / Apache)

SPA olduğu için tüm bilinmeyen yolları `index.html`'e yönlendir:

```nginx
location / {
  try_files $uri $uri/ /index.html;
}
```

---

## Dosya yapısı

```
index.html                 uygulama kabuğu
supabase/schema.sql        tüm veritabanı kurulumu (tek dosya)
src/
  main.js                  rota tanımları
  lib/router.js            küçük SPA yönlendirici
  lib/api.js               Supabase çağrıları (RPC + view)
  lib/utils.js             geri sayım, bildirim, konfeti, panoya kopyalama
  components/cark.js       canvas çarkı (ağırlıklı dilimler, hedefe dönüş)
  views/ana-sayfa.js       çekiliş seçimi
  views/cekilis.js         katılım + canlı çark + kazanan ekranı
  views/yetkili.js         yetkili paneli
  style.css                tüm stiller
```

---

## SSS

**"Veritabanı kurulumu tamamlanmamış" hatası alıyorum.**
`supabase/schema.sql` dosyasını SQL Editor'de henüz çalıştırmamışsın. Çalıştır, sayfayı yenile.

**Kod oluştururken hata alıyorum.**
Tek seferde en fazla 100 kod üretilebilir; ayrıca şifre oturumun düşmüş olabilir — çıkış yapıp
tekrar gir.

**Çark dönmüyor.**
Çark yalnızca süre bittiğinde döner. Test için panelden **"Çekilişi Şimdi Bitir"** kullan.

**Aynı kişi iki kodla katılabilir mi?**
Evet, her kod ayrı bir katılım hakkıdır. (Giriş sistemi olmadığı için kişi bazlı kısıt yok.)
