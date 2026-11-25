// Vercel Serverless Function — iletişim formu gönderimi (/api/iletisim).
// Netlify Forms'un yerini alır: gönderim hem Supabase'e yazılır hem e-posta gider.
//
// GEREKLİ ORTAM DEĞİŞKENLERİ (Vercel > Settings > Environment Variables):
//   SUPABASE_URL               https://xxxx.supabase.co  (VITE_SUPABASE_URL ile aynı değer)
//   SUPABASE_SERVICE_ROLE_KEY  Supabase > Settings > API > service_role      ⚠️ GİZLİ
//   RESEND_API_KEY             https://resend.com > API Keys                 ⚠️ GİZLİ
//   CONTACT_TO_EMAIL           mesajların düşeceği adres (ör. info@cobantas.com)
//   CONTACT_FROM_EMAIL         Resend'de doğrulanmış gönderen (ör. site@cobantas.com)
//
// ⚠️ Bu değişkenlere VITE_ ÖNEKİ KOYMA. Vite, VITE_* ile başlayan her değeri tarayıcı
//    paketinin içine gömer; service_role anahtarı böylece herkese açık hâle gelirdi.
//
// TASARIM KURALI: Amaç müşteri adayını KAYBETMEMEK. Veritabanı ve e-posta ayrı ayrı
// denenir; biri çalıştıysa kullanıcıya başarı döner (hangisinin düştüğü loglanır).
// İkisi de düşerse 502 döner, kullanıcı hata mesajını görüp telefonla ulaşabilir.
// Resend ayarlanmadıysa e-posta sessizce atlanır — form yine Supabase'e yazar.

const LIMITS = { ad: 80, soyad: 80, email: 160, telefon: 40, aciklama: 4000 };

function clean(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

async function saveToSupabase(msg) {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY tanımlı değil');

  const res = await fetch(`${url.replace(/\/$/, '')}/rest/v1/contact_messages`, {
    method: 'POST',
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=minimal',
    },
    body: JSON.stringify(msg),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function sendEmail(msg) {
  const key = process.env.RESEND_API_KEY;
  const to = process.env.CONTACT_TO_EMAIL;
  const from = process.env.CONTACT_FROM_EMAIL;
  // Resend henüz kurulmadıysa bu adım atlanır, kayıt yine Supabase'de durur.
  if (!key || !to || !from) return { skipped: true };

  const adSoyad = `${msg.ad} ${msg.soyad}`.trim();
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: `Çobantaş Web Sitesi <${from}>`,
      to: [to],
      // Yanıtla'ya basınca doğrudan müşteriye gitsin
      reply_to: msg.email,
      subject: `Yeni iletişim formu: ${adSoyad}`,
      text: [
        `Ad Soyad : ${adSoyad}`,
        `E-posta  : ${msg.email}`,
        `Telefon  : ${msg.telefon || '—'}`,
        '',
        'Mesaj:',
        msg.aciklama,
        '',
        '—',
        'cobantas.com iletişim formundan gönderildi.',
      ].join('\n'),
    }),
    signal: AbortSignal.timeout(10000),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return { skipped: false };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  // Vercel gövdeyi JSON olarak ayrıştırır; yine de string gelme ihtimaline karşı toleranslı
  let body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = null; }
  }
  if (!body || typeof body !== 'object') {
    return res.status(400).json({ error: 'invalid_body' });
  }

  // Bal küpü: insanlar bu alanı görmez, botlar doldurur.
  // Bota başarı dönüyoruz — hata görürse farklı bir yol denemeye kalkar.
  if (clean(body['bot-field'], 200)) return res.status(200).json({ ok: true });

  const msg = {
    ad: clean(body.ad, LIMITS.ad),
    soyad: clean(body.soyad, LIMITS.soyad),
    email: clean(body.email, LIMITS.email),
    telefon: clean(body.telefon, LIMITS.telefon) || null,
    aciklama: clean(body.aciklama, LIMITS.aciklama),
  };

  if (!msg.ad || !msg.soyad || !msg.email || !msg.aciklama) {
    return res.status(400).json({ error: 'missing_fields' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(msg.email)) {
    return res.status(400).json({ error: 'invalid_email' });
  }

  const [saved, mailed] = await Promise.allSettled([saveToSupabase(msg), sendEmail(msg)]);

  if (saved.status === 'rejected') console.error('iletisim: Supabase yazılamadı —', saved.reason?.message);
  if (mailed.status === 'rejected') console.error('iletisim: e-posta gönderilemedi —', mailed.reason?.message);

  const dbSaved = saved.status === 'fulfilled';
  // "atlandı" gönderilmiş saymaz — Resend kurulmadıysa e-posta hiç çıkmadı demektir
  const emailSent = mailed.status === 'fulfilled' && !mailed.value?.skipped;

  // Hiçbiri tutmadıysa gönderim kaybolmuş demektir; kullanıcıya dürüstçe hata dön.
  if (!dbSaved && !emailSent) {
    return res.status(502).json({ error: 'delivery_failed' });
  }

  return res.status(200).json({ ok: true });
}
