# Claude · Opus 5.5

Anthropic Messages API'ye doğrudan tarayıcıdan bağlanan, Türkçe ve duyarlı bir sohbet arayüzü. Uygulama sunucusu veya derleme adımı gerekmez.

## Yerelde çalıştırma

Depoyu HTTP üzerinden sunun (`index.html` dosyasını `file://` olarak açmayın):

```sh
python3 -m http.server 8000 --bind 0.0.0.0
```

Ardından `http://localhost:8000` adresini açıp **API ayarları** bölümüne Anthropic API anahtarınızı girin. Varsayılan model kimliği `claude-opus-5-5`'tir; hesabınızda etkin olan farklı bir model kimliğini aynı bölümden girebilirsiniz.

## GitHub Pages

`.github/workflows/pages.yml`, `main`, bu çalışma branch'i ve mevcut Pages yayın branch'ine push edildiğinde tetiklenir. Yalnızca `index.html`, `styles.css` ve `app.js` dosyalarını yayımlar; eski uygulama dosyaları Pages çıktısına karışmaz.

## API ve gizlilik

- API anahtarı bu tarayıcının `localStorage` alanında saklanır. **Anahtarı sil** düğmesi anahtarı kaldırır.
- İstekler tarayıcıdan doğrudan `https://api.anthropic.com/v1/messages` adresine gider. Uygulamanın anahtarı alan veya saklayan bir sunucusu yoktur.
- API kullanımı Anthropic hesabınız üzerinden ücretlendirilebilir. Güvenmediğiniz cihazlarda API anahtarı kullanmayın.
- Sohbetler yalnızca açık tarayıcı oturumu boyunca bellekte tutulur; sayfa yenilendiğinde sohbet geçmişi silinir.

## Dosyalar

Dosya seçici ve sürükle-bırak alanı tüm uzantıları kabul eder; sınır dosya başına 12 MB, mesaj başına toplam 20 MB ve sohbet başına toplam 16 MB'tır. PDF'ler, JPEG/PNG/GIF/WebP görseller ve yaygın metin/kod biçimleri içerikleriyle gönderilir. Diğer ikili biçimler sohbete eklenir, ancak bu arayüz Claude Messages API'ye ham içeriklerini iletemez; bunun yerine dosya adı, türü ve boyutu paylaşılır. Asistanın kod/metin bloklarında **Kopyala** ve **İndir** düğmeleri bulunur; metin tabanlı çıktıları yerel dosya olarak kaydedebilirsiniz.

Anthropic Messages API metin yanıtı üretir; bu nedenle arayüz ikili görsel, ses veya video dosyası oluşturduğunu iddia etmez.
