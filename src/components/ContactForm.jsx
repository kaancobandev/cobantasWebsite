import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLang } from '../context/LanguageContext';

// İletişim formu — hem ana sayfada hem İletişim sayfasında kullanılır.
// Gönderim /api/iletisim fonksiyonuna gider; o da Supabase'e yazıp e-posta atar
// (bkz. api/iletisim.js). Daha önce Netlify Forms kullanılıyordu, Vercel'de karşılığı
// olmadığı için değiştirildi. Alan adları fonksiyondaki doğrulamayla eşleşmeli —
// yalnızca etiketler çevrilir.
export default function ContactForm() {
  const { t } = useLang();
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error
  const [form, setForm] = useState({ ad: '', soyad: '', email: '', telefon: '', aciklama: '' });
  const [botField, setBotField] = useState('');
  // KVKK açık rızası. Sunucuya gönderilmiyor; tarayıcıda gönderimi engelleyen bir kapı.
  const [onay, setOnay] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus('submitting');
    try {
      const res = await fetch('/api/iletisim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 'bot-field': botField, ...form }),
      });
      if (!res.ok) throw new Error('network');
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const field = 'w-full border border-stone-300 bg-stone-50 px-4 py-3 text-ink-900 outline-none transition-colors focus:border-bronze-600 focus:bg-white focus:ring-2 focus:ring-bronze-600/15';
  const label = 'mb-2 block text-[0.7rem] font-semibold uppercase tracking-widestx text-ink-500';

  if (status === 'success') {
    return (
      <div className="border border-stone-200 bg-white p-8 text-center shadow-soft md:p-10">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-bronze-600 text-white">
          <CheckCircle2 className="h-7 w-7" strokeWidth={1.75} />
        </div>
        <h3 className="mt-6 font-serif text-2xl text-ink-900">{t('form.successTitle')}</h3>
        <p className="mt-2 text-sm leading-relaxed text-ink-500">{t('form.successBody')}</p>
      </div>
    );
  }

  return (
    <div className="border border-stone-200 bg-white p-8 shadow-soft md:p-10">
      <h3 className="font-serif text-2xl text-ink-900">{t('form.title')}</h3>
      <p className="mt-2 text-sm text-ink-500">{t('form.subtitle')}</p>
      {/* method="POST" bilinçli olarak YOK: Netlify Forms zamanından kalmıştı ve
          JS yüklenmezse tarayıcı formu mevcut adrese (/iletisim) POST ederdi. */}
      <form onSubmit={handleSubmit} className="mt-8 space-y-5">
        {/* Bal küpü: insanlar görmez, botlar doldurur -> sunucu tarafında ayıklanır */}
        <p className="hidden">
          <label>
            <input
              name="bot-field"
              tabIndex={-1}
              autoComplete="off"
              value={botField}
              onChange={(e) => setBotField(e.target.value)}
            />
          </label>
        </p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="cf-ad" className={label}>{t('form.ad')}</label>
            <input id="cf-ad" type="text" name="ad" value={form.ad} onChange={onChange} required className={field} />
          </div>
          <div>
            <label htmlFor="cf-soyad" className={label}>{t('form.soyad')}</label>
            <input id="cf-soyad" type="text" name="soyad" value={form.soyad} onChange={onChange} required className={field} />
          </div>
        </div>
        <div>
          <label htmlFor="cf-email" className={label}>{t('form.email')}</label>
          <input id="cf-email" type="email" name="email" value={form.email} onChange={onChange} required className={field} />
        </div>
        <div>
          <label htmlFor="cf-telefon" className={label}>{t('form.telefon')}</label>
          <input id="cf-telefon" type="tel" name="telefon" value={form.telefon} onChange={onChange} className={field} />
        </div>
        <div>
          <label htmlFor="cf-aciklama" className={label}>{t('form.aciklama')}</label>
          <textarea id="cf-aciklama" name="aciklama" rows="4" value={form.aciklama} onChange={onChange} required className={field} />
        </div>

        {/* KVKK açık rıza kutusu — işaretlenmeden gönderim yapılamaz.
            Dokunma hedefi WCAG 2.2 SC 2.5.8 gereği 24x24 px'ten küçük olmamalı:
            kutu görsel olarak 16px kalıyor, p-1 ile tıklanabilir alan 24px'e çıkıyor. */}
        <div className="flex items-start gap-2">
          <input
            id="cf-onay"
            type="checkbox"
            name="onay"
            required
            checked={onay}
            onChange={(e) => setOnay(e.target.checked)}
            className="mt-0.5 h-4 w-4 flex-shrink-0 border-box p-1 accent-bronze-600"
            style={{ minWidth: 24, minHeight: 24 }}
          />
          <label htmlFor="cf-onay" className="text-sm leading-relaxed text-ink-600">
            {t('form.onayPre')}{' '}
            <Link to="/kvkk" className="text-bronze-700 underline transition-colors hover:text-bronze-800">
              {t('legal.kvkkTitle')}
            </Link>{' '}
            {t('form.onayMid')}{' '}
            <Link to="/gizlilik" className="text-bronze-700 underline transition-colors hover:text-bronze-800">
              {t('legal.gizlilikTitle')}
            </Link>{' '}
            {t('form.onayPost')}
          </label>
        </div>

        {status === 'error' && (
          <p className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{t('form.error')}</p>
        )}

        <button
          type="submit"
          disabled={status === 'submitting' || !onay}
          className="group flex w-full items-center justify-center gap-3 bg-bronze-600 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-white transition-colors hover:bg-bronze-700 disabled:opacity-60"
        >
          {status === 'submitting' ? t('form.submitting') : t('form.submit')}
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </form>
    </div>
  );
}
