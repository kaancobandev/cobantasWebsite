import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import translations from '../i18n/translations';

const LanguageContext = createContext(null);

function getPath(obj, path) {
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

// Varsayılan TR. Daha önce "tarayıcı dili tr değilse en" idi; Googlebot en-US ile
// taradığı için siteyi İngilizce çiziyordu — oysa sunucudan gelen başlık, açıklama,
// OG etiketleri ve JSON-LD Türkçe. Üretilen HTML'lerin gövdesi boş (<div id="root">)
// olduğu için indekslenen metnin tamamı render'dan geliyor, yani uyumsuzluk doğrudan
// arama sonuçlarına yansıyordu. EN artık yalnızca ziyaretçinin LangToggle ile yaptığı
// bilinçli seçim; o seçim localStorage'da kalır.
function initialLang() {
  try {
    const saved = localStorage.getItem('lang');
    if (saved === 'tr' || saved === 'en') return saved;
  } catch { /* localStorage kapalıysa sorun değil */ }
  return 'tr';
}

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang;
    try { localStorage.setItem('lang', lang); } catch { /* yok say */ }
  }, [lang]);

  // t('home.hero.title') → geçerli dildeki değer; yoksa TR'ye, o da yoksa anahtara düşer
  const t = useCallback(
    (key) => {
      const val = getPath(translations[lang], key);
      if (val !== undefined) return val;
      const fb = getPath(translations.tr, key);
      return fb !== undefined ? fb : key;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLang must be used within LanguageProvider');
  return ctx;
}
