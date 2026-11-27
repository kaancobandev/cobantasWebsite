import { useEffect } from 'react';
import LegalLayout from '../components/LegalLayout';
import { contactInfo } from '../data/site';
import { useLang } from '../context/LanguageContext';

// KVKK Aydınlatma Metni (/kvkk).
// İçerik, sitenin ÖLÇÜLEN veri akışlarına göre yazıldı: iletişim formu alanları
// (ad, soyad, e-posta, telefon, açıklama) -> Supabase `contact_messages`; proje
// kayıtlarındaki referans kişi adı ve telefonu -> proje detay sayfalarında yayımlanıyor.
// Üçüncü taraflar ölçümle doğrulandı; bkz. /gizlilik.
export default function Kvkk() {
  const { t } = useLang();

  useEffect(() => {
    document.title = `${t('legal.kvkkTitle')} | Çobantaş`;
    return () => { document.title = 'Çobantaş | Gayrimenkul & İnşaat'; };
  }, [t]);

  return (
    <LegalLayout titleKey="legal.kvkkTitle" introKey="legal.kvkkIntro">
      <div>
        <h2>1. Veri sorumlusu</h2>
        <p className="mt-4">
          6698 sayılı Kişisel Verilerin Korunması Kanunu (“KVKK”) uyarınca veri sorumlusu
          <strong> Çobantaş Gayrimenkul İnşaat</strong>’tır.
        </p>
        <ul className="mt-4">
          <li><strong>Adres:</strong> {contactInfo.address}</li>
          <li><strong>E-posta:</strong> <a href={contactInfo.emailHref}>{contactInfo.email}</a></li>
          <li><strong>Telefon:</strong> <a href={contactInfo.phoneHref}>{contactInfo.phoneDisplay}</a></li>
        </ul>
      </div>

      <div>
        <h2>2. İşlenen kişisel veriler ve toplanma yöntemi</h2>

        <p className="mt-4"><strong>a) İletişim formu</strong></p>
        <p className="mt-2">
          Sitedeki iletişim formunu doldurduğunuzda şu veriler tarafımıza iletilir ve
          kaydedilir: <strong>ad, soyad, e-posta adresi, telefon numarası (isteğe bağlı)</strong> ve
          formun açıklama alanına yazdığınız <strong>serbest metin</strong>. Veriler yalnızca sizin
          formu göndermenizle, elektronik ortamda toplanır. Form gönderimi kayıt altına alınırken
          IP adresiniz saklanmaz.
        </p>

        <p className="mt-5"><strong>b) Proje referans bilgileri</strong></p>
        <p className="mt-2">
          Proje detay sayfalarında, ilgili projede birlikte çalışılan kurum veya kişilere ait
          <strong> ad, unvan ve iletişim telefonu</strong> referans bilgisi olarak yayımlanmaktadır.
          Bu veriler, projelerin doğrulanabilirliğini sağlamak amacıyla gösterilir. Bu kapsamda
          verisi yayımlanan kişiler, aşağıdaki başvuru kanalından yayından kaldırılmasını talep edebilir.
        </p>
      </div>

      <div>
        <h2>3. İşleme amaçları</h2>
        <ul className="mt-4">
          <li>İlettiğiniz talep, teklif veya soruyu değerlendirmek ve size geri dönüş yapmak</li>
          <li>Talep konusu iş kapsamında sizinle iletişim kurmak ve süreci yürütmek</li>
          <li>Tamamlanan projelerin referanslarıyla birlikte tanıtılması</li>
          <li>Hukuki yükümlülüklerin yerine getirilmesi ve doğabilecek uyuşmazlıklarda delil sağlanması</li>
        </ul>
        <p className="mt-4">
          Kişisel verileriniz <strong>pazarlama amacıyla kullanılmaz</strong>, üçüncü kişilere
          satılmaz ve sizin talebiniz dışında bir listeye eklenmez.
        </p>
      </div>

      <div>
        <h2>4. Hukuki sebepler</h2>
        <p className="mt-4">
          İletişim formu verileri, formu gönderirken verdiğiniz <strong>açık rızaya</strong> (KVKK m.5/1)
          ve talebinize yanıt verilebilmesi için <strong>meşru menfaate</strong> (KVKK m.5/2-f) dayanılarak
          işlenir. Referans bilgileri, sözleşme ilişkisinin kurulması ve ifasıyla doğrudan ilgili olması
          (KVKK m.5/2-c) ile meşru menfaat (KVKK m.5/2-f) hukuki sebeplerine dayanır.
        </p>
      </div>

      <div>
        <h2>5. Aktarım ve yurt dışına aktarım</h2>
        <p className="mt-4">
          Site, aşağıdaki hizmet sağlayıcıların altyapısını kullanır. Bu sağlayıcıların sunucuları
          <strong> yurt dışında</strong> bulunduğundan, verileriniz KVKK m.9 kapsamında yurt dışına
          aktarılmış sayılır:
        </p>
        <ul className="mt-4">
          <li><strong>Vercel</strong> — sitenin barındırılması ve form isteğinin işlenmesi</li>
          <li><strong>Supabase</strong> — form kayıtlarının ve proje verilerinin saklanması</li>
          <li><strong>Google</strong> — yazı tipleri ve İletişim sayfasındaki harita (sayfa açıldığında IP adresiniz bu hizmetlere iletilir)</li>
        </ul>
        <p className="mt-4">
          Ayrıntılı liste ve tarayıcı depolaması için <a href="/gizlilik">Gizlilik ve Çerez Politikası</a>
          sayfasına bakabilirsiniz. Bunlar dışında kişisel verileriniz, hukuken yetkili kamu kurumları
          haricinde üçüncü kişilerle paylaşılmaz.
        </p>
      </div>

      <div>
        <h2>6. Saklama süresi</h2>
        <p className="mt-4">
          İletişim formu kayıtları, talebinizin sonuçlandırılmasının ardından <strong>en fazla 2 yıl</strong> süreyle
          saklanır; bu sürenin sonunda silinir. Daha erken silinmesini talep ederseniz, hukuki bir saklama
          yükümlülüğü bulunmadığı sürece talebiniz yerine getirilir. Referans bilgileri, ilgili proje
          sitede yayında kaldığı sürece saklanır.
        </p>
      </div>

      <div>
        <h2>7. KVKK m.11 kapsamındaki haklarınız</h2>
        <p className="mt-4">Veri sorumlusuna başvurarak şu haklarınızı kullanabilirsiniz:</p>
        <ul className="mt-4">
          <li>Kişisel verinizin işlenip işlenmediğini öğrenme ve işlenmişse buna ilişkin bilgi talep etme</li>
          <li>İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme</li>
          <li>Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme</li>
          <li>Eksik veya yanlış işlenmişse düzeltilmesini isteme</li>
          <li>Silinmesini veya yok edilmesini isteme</li>
          <li>Düzeltme, silme ve yok etme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme</li>
          <li>Münhasıran otomatik sistemlerle analiz edilmesi suretiyle aleyhinize bir sonuç çıkmasına itiraz etme</li>
          <li>Kanuna aykırı işleme sebebiyle zarara uğramanız hâlinde zararın giderilmesini talep etme</li>
        </ul>
      </div>

      <div>
        <h2>8. Başvuru</h2>
        <p className="mt-4">
          Taleplerinizi <a href={contactInfo.emailHref}>{contactInfo.email}</a> adresine e-posta ile veya
          yukarıdaki adrese yazılı olarak iletebilirsiniz. Başvurunuz, talebin niteliğine göre
          <strong> en geç 30 gün</strong> içinde ücretsiz olarak sonuçlandırılır.
        </p>
      </div>
    </LegalLayout>
  );
}
