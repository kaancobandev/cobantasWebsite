import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Eyebrow } from './ui';
import { useLang } from '../context/LanguageContext';

// Hukuki metin sayfalarının ortak kabuğu (/kvkk ve /gizlilik).
//
// NOT — DİL: Gövde metni yalnızca Türkçe. Bunlar Türkiye'de kurulu bir şirketin
// KVKK kapsamındaki bildirimleri; hukuken geçerli olan sürüm Türkçe olanıdır ve
// iki dilde tutmak sürümlerin birbirinden ayrı düşmesi riskini doğurur. Başlık,
// gezinme ve İngilizce ziyaretçiye gösterilen uyarı satırı i18n'den gelir.
export default function LegalLayout({ titleKey, introKey, children }) {
  const { t, lang } = useLang();

  return (
    <>
      <section className="border-b border-stone-200 bg-stone-100">
        <div className="mx-auto max-w-5xl px-6 py-16 md:py-20 lg:px-8">
          <nav className="mb-6 flex items-center gap-2 text-[0.7rem] font-semibold uppercase tracking-widestx text-ink-500">
            <Link to="/" className="transition-colors hover:text-bronze-700">{t('common.home')}</Link>
            <ChevronRight className="h-3 w-3 text-bronze-600" />
            <span className="text-bronze-700">{t(titleKey)}</span>
          </nav>
          <Eyebrow>{t('legal.eyebrow')}</Eyebrow>
          <h1 className="mt-6 max-w-3xl font-serif text-4xl leading-[1.1] text-ink-900 md:text-5xl">
            {t(titleKey)}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-500">{t(introKey)}</p>
        </div>
      </section>

      <section className="bg-white py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-6 lg:px-8">
          {lang === 'en' && (
            <p className="mb-10 border-l-2 border-bronze-400 bg-stone-50 px-5 py-4 text-sm leading-relaxed text-ink-600">
              {t('legal.trOnly')}
            </p>
          )}

          {/* Ortak tipografi: başlıklar h2, gövde okunaklı satır aralığı */}
          <div className="space-y-10 text-ink-700 [&_a]:text-bronze-700 [&_a]:underline [&_a:hover]:text-bronze-800 [&_h2]:font-serif [&_h2]:text-2xl [&_h2]:text-ink-900 [&_li]:leading-relaxed [&_p]:leading-relaxed [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
            {children}
          </div>

          <p className="mt-14 border-t border-stone-200 pt-6 text-sm text-ink-500">
            {t('legal.updated')} <strong className="text-ink-700">27.11.2026</strong>
          </p>
        </div>
      </section>
    </>
  );
}
