import { useEffect } from 'react';
import LegalLayout from '../components/LegalLayout';
import { contactInfo } from '../data/site';
import { useLang } from '../context/LanguageContext';

// Gizlilik ve Çerez Politikası (/gizlilik).
// Buradaki her iddia kod taramasıyla doğrulandı (2026-11-27):
//   document.cookie       -> sıfır eşleşme (çerez yok)
//   localStorage          -> yalnızca 'lang' anahtarı (+ /admin girişinde Supabase oturumu)
//   analitik/izleme       -> gtag, GA, Plausible, Clarity, Hotjar, Pixel: sıfır eşleşme
//   dış origin'ler        -> fonts.googleapis.com, fonts.gstatic.com, www.google.com (harita),
//                            images.unsplash.com (hero yedeği), + Supabase ve Vercel
// Bu listeyi değiştiren bir kod değişikliği yaparsan burayı da güncelle.
export default function Gizlilik() {
  const { t } = useLang();

  useEffect(() => {
    document.title = `${t('legal.gizlilikTitle')} | Çobantaş`;
    return () => { document.title = 'Çobantaş | Gayrimenkul & İnşaat'; };
  }, [t]);

  return (
    <LegalLayout titleKey="legal.gizlilikTitle" introKey="legal.gizlilikIntro">
      <div>
        <h2>1. Kısaca</h2>
        <ul className="mt-4">
          <li>Bu sitede <strong>çerez kullanılmıyor</strong>.</li>
          <li>Hiçbir <strong>analitik veya izleme aracı</strong> yok — ziyaretiniz kaydedilmiyor, profilleme yapılmıyor.</li>
          <li>Reklam ağı, sosyal medya pikseli veya üçüncü taraf izleyici <strong>bulunmuyor</strong>.</li>
          <li>Tarayıcınızda tuttuğumuz tek şey <strong>dil tercihiniz</strong>.</li>
        </ul>
      </div>

      <div>
        <h2>2. Çerezler ve tarayıcı depolaması</h2>
        <p className="mt-4">
          Site size <strong>çerez (cookie) yerleştirmez</strong>. Yalnızca tarayıcınızın yerel
          depolamasında (<em>localStorage</em>) şu kayıt tutulur:
        </p>
        <ul className="mt-4">
          <li>
            <strong><code>lang</code></strong> — seçtiğiniz site dili (TR/EN). Sayfalar arasında
            tercihinizin korunması için kullanılır, kimlik bilgisi içermez ve hiçbir yere gönderilmez.
          </li>
        </ul>
        <p className="mt-4">
          Yalnızca yönetim paneline (<code>/admin</code>) giriş yapılması hâlinde, oturumun açık
          kalabilmesi için Supabase tarafından bir oturum anahtarı aynı yerel depolamada saklanır.
          Bu, site ziyaretçilerini ilgilendirmez.
        </p>
        <p className="mt-4">
          Bu kaydı tarayıcınızın ayarlarından istediğiniz zaman silebilirsiniz; sitenin çalışmasını
          engellemez, yalnızca dil tercihi sıfırlanır.
        </p>
      </div>

      <div>
        <h2>3. Üçüncü taraf hizmetler</h2>
        <p className="mt-4">
          Sayfalar açıldığında tarayıcınız aşağıdaki hizmetlere istek gönderir. Bu hizmetler,
          teknik olarak <strong>IP adresinizi ve tarayıcı bilgilerinizi</strong> görebilir. Sunucuları
          yurt dışındadır.
        </p>
        <ul className="mt-4">
          <li><strong>Vercel</strong> — sitenin barındırılması. Tüm sayfa istekleri buradan geçer.</li>
          <li><strong>Supabase</strong> — proje verileri ve proje fotoğrafları buradan çekilir; iletişim formu kayıtları burada saklanır.</li>
          <li><strong>Google Fonts</strong> (<code>fonts.googleapis.com</code>, <code>fonts.gstatic.com</code>) — sitenin yazı tipleri.</li>
          <li><strong>Google Haritalar</strong> (<code>www.google.com</code>) — yalnızca <a href="/iletisim">İletişim</a> sayfasındaki gömülü harita.</li>
          <li><strong>Unsplash</strong> (<code>images.unsplash.com</code>) — anasayfada proje görselleri yüklenene kadar gösterilen geçici yedek görsel.</li>
        </ul>
        <p className="mt-4">
          Bu hizmetlerin kendi gizlilik politikaları geçerlidir. Bunların hiçbiri tarafımızca
          izleme veya reklam amacıyla yapılandırılmamıştır.
        </p>
      </div>

      <div>
        <h2>4. İletişim formu</h2>
        <p className="mt-4">
          Formla ilettiğiniz ad, soyad, e-posta, telefon ve açıklama bilgileri Supabase
          veritabanında saklanır ve yalnızca talebinize yanıt vermek için kullanılır. Hangi
          verinin hangi amaçla, hangi hukuki sebeple işlendiği ve haklarınız için
          <a href="/kvkk"> KVKK Aydınlatma Metni</a> sayfasına bakınız.
        </p>
      </div>

      <div>
        <h2>5. Güvenlik</h2>
        <p className="mt-4">
          Site yalnızca HTTPS üzerinden sunulur. Form kayıtlarına erişim, veritabanı düzeyinde
          tanımlı yetki kurallarıyla tek bir yönetici hesabıyla sınırlandırılmıştır; kayıtlar
          site ziyaretçilerine kapalıdır.
        </p>
      </div>

      <div>
        <h2>6. Değişiklikler ve iletişim</h2>
        <p className="mt-4">
          Bu politika, sitede kullanılan hizmetler değiştiğinde güncellenir ve güncelleme tarihi
          sayfanın altında belirtilir. Sorularınız için:{' '}
          <a href={contactInfo.emailHref}>{contactInfo.email}</a>
        </p>
      </div>
    </LegalLayout>
  );
}
