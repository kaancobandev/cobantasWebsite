# Yönetim Paneli Kurulumu (Supabase)

Panel `/admin` adresinde çalışır (örn. `https://siteniz.com/admin`). Yalnızca yetkili e-posta giriş yapabilir.
Aşağıdaki adımları bir kez yapınca panel aktif olur.

## 1. Supabase projesi
1. https://supabase.com → giriş yap → **New project** ile bir proje oluştur (ücretsiz plan yeterli).
2. Proje açılınca **Settings → API** sayfasına git. Şu iki değeri kopyala:
   - **Project URL**
   - **anon public** key

## 2. Veritabanı + depolama

> ⚠️ **`setup.sql`'i YALNIZCA ilk kurulumda çalıştır.** Betik `projects_admin_write` ve
> `media_admin_*` politikalarını **gevşek** hâlleriyle kuruyor (`using(true)` — yani giriş
> yapmış herkes yazabilir). Bu politikaları `lock-rls.sql` sıkılaştırıyor ve **iki dosya
> aynı politika adlarını kullanıyor**. `setup.sql` bir kez daha koşarsa sıkılaştırma
> **sessizce geri alınır** ve yazma yetkisi "giriş yapmış herkes"e açılır. Yanlışlıkla
> çalıştırdıysan hemen ardından `lock-rls.sql`'i de çalıştır.

1. Supabase'de soldan **SQL Editor → New query**.
2. *(yalnız ilk kurulum)* [`supabase/setup.sql`](supabase/setup.sql) içeriğini yapıştır, **Run**.
   - `projects` tablosunu, RLS kurallarını ve `project-media` foto kovasını oluşturur.
   - En alttaki "başlangıç verisi" bloğu mevcut 6 projeyi ekler (istemezsen o kısmı silebilirsin).
3. *(yalnız ilk kurulum)* [`supabase/lock-rls.sql`](supabase/lock-rls.sql) — **atlanmamalı.**
   Yazma yetkisini tek admin e-postasına kilitler. Adres dosyada **5 yerde** geçiyor;
   e-postayı değiştirirsen hepsini güncelle.
4. [`supabase/contact-messages.sql`](supabase/contact-messages.sql) — iletişim formu
   mesajlarının düştüğü `contact_messages` tablosunu oluşturur (panelde **Gelen Mesajlar**
   sekmesinde görünür). Idempotent, tekrar çalıştırmak güvenli.
   - İçindeki admin e-postası `lock-rls.sql`'deki ile **aynı** olmalı.
   - Not: tablo varsa ama RLS yanlış kuruluysa PostgREST hata vermez, boş dizi döner ve
     panel "Henüz mesaj gelmemiş" gösterir — yani yanlış yapılandırma görünmez olur.
     Form gönderip satırın gerçekten düştüğünü doğrula.

## 3. Admin kullanıcısı (sadece sen)
1. Supabase → **Authentication → Users → Add user**.
2. Giriş yapacağın **e-posta** ve **şifreyi** belirle (bunu panelde kullanacaksın).
3. Başkası kayıt olamasın diye: **Authentication → Sign In / Providers → Email** altında
   **"Allow new users to sign up"** seçeneğini **kapat**.

## 4. Anahtarları siteye tanıt
### Yerelde (bilgisayarında)
Proje kökündeki `.env` dosyasını aç ve doldur:
```
VITE_SUPABASE_URL=https://xxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
VITE_ADMIN_EMAIL=senin@eposta.com
```
Sonra `npm run dev` ile çalıştır, `http://localhost:5173/admin` adresine git.

### Vercel'de (canlı site)
Vercel → projen → **Settings → Environment Variables**. Tam liste için
[`.env.example`](.env.example) dosyasına bak. Kısaca:

| Değişken | Gizli mi | Ne işe yarar |
|---|---|---|
| `VITE_SUPABASE_URL` | hayır | Site + derleme betikleri (sitemap/OG) |
| `VITE_SUPABASE_ANON_KEY` | hayır | Site + derleme betikleri |
| `VITE_ADMIN_EMAIL` | hayır | Panele girebilecek tek e-posta |
| `SUPABASE_URL` | hayır | Fonksiyon (verilmezse `VITE_SUPABASE_URL`'e düşer) |
| `SUPABASE_SERVICE_ROLE_KEY` | **evet** | `/api/iletisim` form kaydı |
| `RESEND_API_KEY` | **evet** | Form bildirim e-postası |
| `CONTACT_TO_EMAIL` | hayır | Mesajların gideceği adres |
| `CONTACT_FROM_EMAIL` | hayır | Resend'de doğrulanmış gönderen |

Hepsini **Production, Preview ve Development** ortamlarının üçüne de ekle, sonra
**Deployments → ⋯ → Redeploy** ile yeniden derlet.

> ⚠️ **İlk içe aktarmadan ÖNCE girilmeli.** İlk dağıtım Production ortam değişkenleriyle
> derlenir; `VITE_SUPABASE_URL` ve `VITE_SUPABASE_ANON_KEY` o anda yoksa sitemap ve 16 proje
> detayının paylaşım etiketleri **sessizce eksik** üretilir (derleme yeşil görünür).

> ⚠️ **`SUPABASE_SERVICE_ROLE_KEY` için mevcut legacy anahtar (`eyJ...` JWT) kullanılacak.**
> Supabase'in yeni `sb_secret_...` anahtarlarına geçilmemeli: `api/iletisim.js` anahtarı
> hem `apikey` hem `Authorization: Bearer` başlığında gönderiyor, yeni anahtarlar ise
> `Bearer` olarak gönderilemiyor (JWT değiller). Geçilirse yazma 401 alır, fonksiyon
> "biri tuttuysa 200" tasarımı yüzünden kullanıcıya **"gönderildi"** der ve kayıt kaybolur.
> Anahtar takası ayrı bir iş: o zaman `Authorization` satırı silinip yalnız `apikey` kalmalı.

**Node sürümü:** `package.json` → `engines.node` = `"24.x"`. Vercel sürümü yalnız buradan
ve proje ayarlarından okur (`netlify.toml`'daki `NODE_VERSION` ve `.node-version`
**okunmaz**). Değer **aralık yazılmamalı** (`>=22` gibi) — Vercel aralığı yukarı çözüp
en güncel sürüme (bugün 26.x) tırmanır. Tam sürüm de (`24.14.1`) yazılmamalı, yalnız ana sürüm.

> **Neden `VITE_` önekli olanlar derlemede de gerekli:** `prebuild` (sitemap) ve `postbuild`
> (OG ön-render) betikleri Supabase'den proje listesini çeker. Bu iki değişken yoksa site
> yine yayına çıkar ama sitemap yalnızca sabit sayfaları içerir ve proje detaylarının
> paylaşım önizlemeleri üretilmez.

> **Güvenlik notu 1:** `anon` anahtar herkese açık olacak şekilde tasarlanmıştır (sızıntı değildir);
> verilerini koruyan şey yukarıdaki RLS kurallarıdır.

> **Güvenlik notu 2:** `VITE_` ile başlayan her değer derleme sırasında tarayıcı paketinin
> **içine gömülür**. Bu yüzden `SUPABASE_SERVICE_ROLE_KEY` ve `RESEND_API_KEY`
> değişkenlerine **asla `VITE_` öneki verme** — verirsen anahtarlar herkese açık hâle gelir.

## Panel nasıl kullanılır
`/admin` → e-posta + şifre ile giriş → **Yeni Proje**:
- **Kapak fotoğrafı** (liste ve kart görseli)
- **Proje adı**
- **Tür** (Müteahhitlik / Taahhüt / Kentsel Dönüşüm / Sanayi Yapıları)
- **Alan (m²)**
- **Detay metni** (proje sayfasında görünür)
- **Carousel fotoğrafları** (detay sayfasındaki kayan galeri)

Eklenen projeler **en son eklenen en başta** olacak şekilde Projeler sayfasında listelenir; bir projeye
tıklayınca detay sayfası (metin + carousel) açılır.

---

## Otomatik yeniden derleme (önerilir)

**Sorun:** Sosyal medya önizlemeleri (WhatsApp/LinkedIn paylaşımında çıkan başlık ve görsel)
ve `sitemap.xml`, **derleme anında** üretilir. Admin panelinden yeni bir proje eklediğinde
proje sitede hemen görünür, ancak paylaşım önizlemesi bir sonraki derlemeye kadar oluşmaz.

**Çözüm:** Supabase'de veri değişince Vercel'i otomatik yeniden derlet.

### 1) Vercel'de deploy hook oluştur
**Vercel → projen → Settings → Git → Deploy Hooks**
- İsim: `supabase-proje-degisikligi`
- Branch: `main`
- **Create Hook** → sana bir URL verir (`https://api.vercel.com/v1/integrations/deploy/...`). Kopyala.

> Bu URL bir paroladır: bilen herkes derleme tetikleyebilir. Bu yüzden **site koduna konmaz**,
> yalnızca Supabase'de saklanır.

### 2) Supabase'de webhook tanımla
**Supabase → Database → Webhooks → Create a new hook**
- Name: `vercel-rebuild`
- Table: `projects`
- Events: **Insert**, **Update**, **Delete** (üçünü de işaretle)
- Type: **HTTP Request**
- Method: **POST**
- URL: 1. adımda kopyaladığın deploy hook adresi
- Kaydet.

Artık panelden proje ekleyip sildiğinde site kendiliğinden yeniden derlenir (~1 dakika)
ve önizlemeler/sitemap güncellenir.

> **Netlify'dan geçtiysen:** Supabase'de eskiden `netlify-rebuild` adında bir webhook vardı
> ve `https://api.netlify.com/build_hooks/...` adresine POST atıyordu. Onu **sil** ya da
> URL'sini yukarıdaki Vercel adresiyle **değiştir** — yoksa artık kullanılmayan Netlify
> sitesini boşuna derletmeye devam eder.

> Kurmak istemezsen alternatif: Vercel → **Deployments → ⋯ → Redeploy** (elle, 10 saniye).
> Ayrıca haftalık yedek işi (`.github/workflows/backup.yml`) da her Pazartesi bir derleme tetikler.

---

## Yönlendirme ve 404 davranışı (`vercel.json`)

`vercel.json` içindeki `rewrites` listesinde **bilinçli olarak `"/(.*)"` gibi genel bir kural yok.**
Sebebi: genel kural her adrese `200` döndürür, Google da bunu "soft 404" olarak işaretler.
Mevcut kurgu şöyle çalışır:

1. Vercel önce **gerçek dosyayı** sunar — derlemede üretilen `hakkimizda.html`,
   `projeler/<id>.html` vb. (doğru paylaşım etiketleriyle). `cleanUrls: true` sayesinde
   bu dosyalar `.html` uzantısı olmadan açılır.
2. Dosya yoksa listedeki `rewrites` devreye girer ve SPA açılır. Bu bir **güvenlik ağıdır**:
   yeni eklenen bir proje henüz yeniden derlenmediyse sayfa yine çalışır.
3. Hiçbiri eşleşmezse `404.html` **gerçek 404 koduyla** sunulur.

Yeni bir public rota eklerken `rewrites` listesine de eklemen gerekir.
