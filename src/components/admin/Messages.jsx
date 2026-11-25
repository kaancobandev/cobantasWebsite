import { useCallback, useEffect, useState } from 'react';
import { Mail, MailOpen, Trash2, Phone, RefreshCw } from 'lucide-react';
import { supabase } from '../../lib/supabase';

// İletişim formundan gelen mesajlar (public.contact_messages).
// Kayıtları /api/iletisim fonksiyonu yazar; burada yalnızca okunur, okundu
// işaretlenir ve silinir. Tablo + RLS: supabase/contact-messages.sql
//
// onUnreadChange: üst bardaki okunmamış sayacını güncellemek için.

const dateFmt = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
});

export default function Messages({ onUnreadChange }) {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchMessages = useCallback(async () => {
    setLoading(true);
    const { data, error: err } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });
    if (err) {
      setError(err.message);
    } else {
      setError('');
      setMessages(data || []);
      onUnreadChange?.((data || []).filter((m) => !m.is_read).length);
    }
    setLoading(false);
  }, [onUnreadChange]);

  useEffect(() => { fetchMessages(); }, [fetchMessages]);

  async function toggleRead(m) {
    const next = !m.is_read;
    // İyimser güncelleme: tıklamanın karşılığı anında görünsün
    setMessages((prev) => {
      const updated = prev.map((x) => (x.id === m.id ? { ...x, is_read: next } : x));
      onUnreadChange?.(updated.filter((x) => !x.is_read).length);
      return updated;
    });
    const { error: err } = await supabase
      .from('contact_messages')
      .update({ is_read: next })
      .eq('id', m.id);
    if (err) { setError(err.message); fetchMessages(); } // başarısızsa gerçek duruma dön
  }

  async function handleDelete(m) {
    if (!window.confirm(`${m.ad} ${m.soyad} adlı kişinin mesajını kalıcı olarak silmek istediğinize emin misiniz?`)) return;
    const { error: err } = await supabase.from('contact_messages').delete().eq('id', m.id);
    if (err) { setError(err.message); return; }
    fetchMessages();
  }

  const unread = messages.filter((m) => !m.is_read).length;

  return (
    <>
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="font-serif text-3xl text-ink-900">Gelen Mesajlar</h1>
          <p className="mt-1 text-sm text-ink-500">
            {messages.length} mesaj{unread > 0 ? ` · ${unread} okunmamış` : ''} · en son gelen en üstte
          </p>
        </div>
        <button
          onClick={fetchMessages}
          className="flex items-center gap-2 border border-ink-900/20 px-5 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ink-800 transition-colors hover:border-bronze-600 hover:text-bronze-700"
        >
          <RefreshCw className="h-4 w-4" /> Yenile
        </button>
      </div>

      {error && (
        <p className="mb-6 border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
          <br />
          <span className="text-xs text-red-600">
            Tablo henüz oluşturulmadıysa <code>supabase/contact-messages.sql</code> betiğini Supabase SQL Editor'de çalıştırın.
          </span>
        </p>
      )}

      {loading ? (
        <p className="text-ink-500">Yükleniyor…</p>
      ) : messages.length === 0 ? (
        <div className="border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-ink-500">Henüz mesaj gelmemiş.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {messages.map((m) => (
            <article
              key={m.id}
              className={`border bg-white p-5 ${m.is_read ? 'border-stone-200' : 'border-bronze-300 shadow-soft'}`}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex items-center gap-2.5">
                    {!m.is_read && <span className="h-2 w-2 flex-shrink-0 rounded-full bg-bronze-600" aria-label="Okunmamış" />}
                    <h2 className="font-serif text-xl text-ink-900">{m.ad} {m.soyad}</h2>
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ink-500">
                    <a href={`mailto:${m.email}`} className="transition-colors hover:text-bronze-700">{m.email}</a>
                    {m.telefon && (
                      <a
                        href={`tel:${m.telefon.replace(/[^\d+]/g, '')}`}
                        className="inline-flex items-center gap-1.5 transition-colors hover:text-bronze-700"
                      >
                        <Phone className="h-3.5 w-3.5" /> {m.telefon}
                      </a>
                    )}
                    <span className="text-ink-400">{dateFmt.format(new Date(m.created_at))}</span>
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center gap-2">
                  <button
                    onClick={() => toggleRead(m)}
                    className="grid h-9 w-9 place-items-center border border-stone-200 text-ink-600 transition-colors hover:border-bronze-600 hover:text-bronze-700"
                    aria-label={m.is_read ? 'Okunmadı olarak işaretle' : 'Okundu olarak işaretle'}
                    title={m.is_read ? 'Okunmadı olarak işaretle' : 'Okundu olarak işaretle'}
                  >
                    {m.is_read ? <MailOpen className="h-4 w-4" /> : <Mail className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() => handleDelete(m)}
                    className="grid h-9 w-9 place-items-center border border-stone-200 text-ink-600 transition-colors hover:border-red-400 hover:text-red-600"
                    aria-label="Sil"
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line border-t border-stone-200 pt-4 text-ink-700">{m.aciklama}</p>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
