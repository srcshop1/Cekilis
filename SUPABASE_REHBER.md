# Supabase Bağlantı Rehberi — Çekiliş

Bu proje Supabase'e bağlı. Aşağıda **ilk kurulum** ve **yayına alma** adımları var.

---

## 1. API anahtarlarını nereden alıyorum?

Supabase Dashboard → projen → **⚙️ Project Settings → API** (yeni arayüzde **API Keys**).

İki değer gerekiyor:

| Değer | Örnek | Nerede kullanılır |
|---|---|---|
| **Project URL** | `https://abcd.supabase.co` | `.env` → `VITE_SUPABASE_URL` |
| **Anahtar** | `eyJhbGci...` (anon) veya `sb_publishable_...` | `.env` → `VITE_SUPABASE_ANON_KEY` |

> Anahtarı bulamıyorsan: Dashboard'da sağ üstteki yeşil **Connect** butonu → **App Frameworks**
> sekmesi. Kod örneğindeki `supabaseKey` değeri aradığın anahtardır.

⚠️ **`service_role` / `sb_secret_...` anahtarını asla kullanma.** O anahtar tüm veritabanına
sınırsız erişim verir ve tarayıcıya gömülmemelidir. Bu proje yalnızca `anon` / `publishable`
anahtar kullanır; güvenlik **RLS** ile sağlanır.

`.env` dosyası `.gitignore` içindedir, GitHub'a gitmez.

---

## 2. Veritabanı kurulumu

`supabase/schema.sql` dosyasının **tamamını** kopyala:

Supabase Dashboard → **SQL Editor** → **New query** → yapıştır → **Run**.

Dosya şunları kurar:

- `cekilisler`, `kodlar`, `ayarlar` tabloları (RLS açık, doğrudan erişim kapalı)
- `v_cekilisler`, `v_katilimcilar` view'ları (herkese açık, güvenli alanlar)
- `cekilis_katil`, `cekilis_kazananlari_hesapla` fonksiyonları (herkes)
- `admin_*` fonksiyonları (şifre doğrulamalı)
- Yetkili şifresi: `dTDSZZsrOob3tbzj`

Tekrar çalıştırmak güvenlidir, mevcut verileri silmez.

---

## 3. Yerelde çalıştırma

```bash
npm install
npm run dev
```

- `http://localhost:5173/` → çekiliş seçimi
- `http://localhost:5173/yetkili` → yetkili paneli
- `http://localhost:5173/c/<id>` → çekiliş ekranı

---

## 4. Şifreyi değiştirme

```sql
update public.ayarlar set deger = 'yeni-sifre' where anahtar = 'admin_sifre';
```

---

## 5. GitHub Pages ile yayına alma

1. Repo → **Settings → Pages → Build and deployment → Source: GitHub Actions**
2. Her `push` otomatik derlenir ve yayınlanır
3. Adres: `https://KULLANICI.github.io/Cekilis/`

İş akışı `.github/workflows/pages.yml` içinde. `BASE_PATH=/Cekilis/` ayarı orada yapılır.

## 6. GitHub → Vercel ile yayına alma

1. [vercel.com](https://vercel.com) → GitHub ile giriş → **Add New → Project**
2. `srcshop1/Cekilis` reposunu seç
3. **Environment Variables** ekle:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. **Deploy** → site yayında, her `git push` otomatik güncellenir

`vercel.json` dosyası `/yetkili` ve `/c/:id` adreslerinin doğrudan açılmasını sağlar.

> **GitHub Pages kullanacaksan:** SPA yönlendirmesi için `404.html` hilesi gerekir ve
> `vite.config.js` içinde `base: '/Cekilis/'` ayarlanmalı. Vercel bu yüzden daha kolay.

---

## 7. GitHub ile kullanıcı girişi (opsiyonel)

Bu projede giriş sistemi **yok** (istenen tasarım böyle). İleride istersen:

1. GitHub → **Settings → Developer settings → OAuth Apps → New OAuth App**
2. Callback URL: `https://PROJE-REF.supabase.co/auth/v1/callback`
3. Supabase → **Authentication → Providers → GitHub** → Client ID/Secret gir
4. Kodda: `supabase.auth.signInWithOAuth({ provider: 'github' })`

---

## 8. Sık karşılaşılan hatalar

| Hata | Çözüm |
|---|---|
| "Veritabanı kurulumu tamamlanmamış" | `supabase/schema.sql` çalıştırılmamış |
| "Şifre hatalı" | `ayarlar` tablosundaki `admin_sifre` değerini kontrol et |
| "Kod üretilemedi" | Nadiren kod çakışması; tekrar dene |
| Çark dönmüyor | Süre bitmemiş; panelden "Çekilişi Şimdi Bitir" |
| Sayfa boş (yayında) | Pages kaynağı "Deploy from a branch" ise derlenmemiş kod sunulur → **GitHub Actions** yap |
| Sayfa boş (yerelde) | `.env` yok veya `npm install` yapılmamış |
| `row-level security` hatası | Şema güncel değil; `schema.sql`'i tekrar çalıştır |
