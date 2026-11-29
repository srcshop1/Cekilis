# Supabase Bağlantı Rehberi — Cekilis Projesi

Bu rehber, **GitHub üzerinde barındırılacak bir siteyi Supabase'e nasıl bağlayacağını** adım adım anlatır.

> Supabase = PostgreSQL veritabanı + Auth (giriş sistemi) + Storage (dosya yükleme) + Realtime API'leri tek çatı altında sunan ücretsiz bir backend platformudur. Firebase'in açık kaynaklı alternatifidir.

---

## Bölüm 1: Supabase Hesabı ve Proje Oluşturma

1. [supabase.com](https://supabase.com) adresine git → **Start your project** → GitHub ile giriş yap.
2. **New project** butonuna tıkla.
3. Proje adı: `cekilis` yaz.
4. Database Password için güçlü bir şifre belirle (**kaydet, unutma!**).
5. Bölge (Region) olarak sana en yakın yeri seç: **Europe West (Ireland)** veya **Frankfurt**.
6. **Create new project** → 1-2 dakika bekle, proje açılsın.

---

## Bölüm 2: API Anahtarlarını Alma (En Önemli Adım)

1. Sol menüden **Project Settings (⚙️) → API** bölümüne git.
2. Burada 2 tane değer göreceksin:
   - **Project URL** → Örn: `https://abcdefghijklmnop.supabase.co` (sonunda `/rest/v1/` **olmaz**)
   - **Anahtar** → iki biçimden biri çıkabilir:
     - Eski arayüz: `anon` / `public` → `eyJhbGciOi...` (JWT)
     - Yeni arayüz: `sb_publishable_...` (publishable key — anon'un yeni adı). `@supabase/supabase-js` v2.49+ bunu destekler.
3. Bu ikisini kopyala. Bunlar koduna yazacağın tek şeyler.

> 🔎 Anahtarı bulamıyorsan en kolay yol: Dashboard'da sağ üstteki yeşil **Connect** butonu → **App Frameworks** sekmesi. Oradaki kod örneğinde `supabaseKey` yazan değer aradığın anahtardır.

> ⚠️ **service_role key'i ASLA frontend koduna yazma!** O sadece sunucu tarafında kullanılır. Biz her zaman `anon` key kullanacağız.

---

## Bölüm 3: Projeyi Bu Repoya Bağlama

Bu repo zaten Vite + Vanilla JS ile hazırlandı. Şimdi bağlantıyı kur:

### 3.1. Bağımlılıkları kur
```bash
npm install
```

### 3.2. .env dosyasını oluştur
```bash
cp .env.example .env
```
`.env` dosyasını aç ve kendi değerlerini yaz:
```env
VITE_SUPABASE_URL=https://SENIN-PROJE-REF.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```

### 3.3. Test et
```bash
npm run dev
```
Tarayıcıda açılan sayfada **"Bağlantıyı Test Et"** butonuna bas. Başarılıysa yeşil mesaj göreceksin.

---

## Bölüm 4: Veritabanında Tablo Oluşturma

Supabase Dashboard → **Table Editor → New table** veya **SQL Editor**'den aşağıdaki SQL'i çalıştır:

```sql
-- Çekiliş katılımcıları tablosu
create table public.katilimcilar (
  id bigint generated always as identity primary key,
  isim text not null,
  email text not null,
  created_at timestamptz default now()
);

-- Row Level Security'yi aç (güvenlik için şart)
alter table public.katilimcilar enable row level security;

-- Herkes okuyabilsin ve ekleyebilsin (anon key ile)
create policy "Herkes okuyabilir" on public.katilimcilar
  for select using (true);

create policy "Herkes ekleyebilir" on public.katilimcilar
  for insert with check (true);
```

Bu tabloyu `src/main.js` içindeki örnek kodla test edebilirsin.

---

## Bölüm 5: GitHub ile Giriş (OAuth) Bağlama

"GitHub ile site yapacağız" dediğin için 2 farklı GitHub bağlantısı var. İkisini de anlatıyorum:

### 5A. Kullanıcılar "GitHub ile Giriş Yapsın" (Supabase Auth)

1. [github.com/settings/applications](https://github.com/settings/applications) → **Developer settings → OAuth Apps → New OAuth App**
2. Application name: `Cekilis`
3. Homepage URL: `http://localhost:5173` (geliştirme için)
4. Authorization callback URL: `https://SENIN-PROJE-REF.supabase.co/auth/v1/callback`
5. **Register application** → Client ID ve Client Secret al.
6. Supabase Dashboard → **Authentication → Providers → GitHub** → Enable et, Client ID/Secret'i yapıştır.
7. Kod tarafında:
```js
await supabase.auth.signInWithOAuth({ provider: 'github' })
```

### 5B. Siteyi GitHub Üzerinden Yayınlama (Deploy)

En kolay yol **Vercel** (GitHub'a bağlanır, otomatik deploy yapar):

1. [vercel.com](https://vercel.com) → GitHub ile giriş yap → **Add New → Project**
2. `srcshop1/Cekilis` reposunu seç.
3. Environment Variables'a `.env` içindeki 2 değeri ekle.
4. **Deploy** → Siten yayında! Her `git push` yaptığında otomatik güncellenir.

Alternatif: **GitHub Pages** de olur ama Vite için `vite.config.js`'de `base: '/Cekilis/'` ayarı gerekir. Vercel daha pratik.

---

## Bölüm 6: Sık Yapılan Hatalar

| Hata | Çözüm |
|---|---|
| `supabaseUrl is required` | `.env` dosyasındaki değişken isimleri `VITE_` ile başlıyor mu kontrol et |
| `Invalid API key` | Anon key'i yanlış kopyalamışsın, tekrar kopyala |
| `new row violates row-level security` | SQL'deki policy'leri çalıştırmamışsın |
| Sayfa boş geliyor | `npm install` yapmayı unutmuşsun |
| GitHub Pages'te beyaz ekran | `base` ayarını kontrol et |

---

## Sonraki Adımlar

1. ✅ Supabase projesi oluştur
2. ✅ `.env` dosyasına anahtarları yaz
3. ✅ `npm run dev` ile bağlantıyı test et
4. ➡️ Çekiliş mantığını (katılımcı ekleme, rastgele kazanan seçme) birlikte kodlayalım
