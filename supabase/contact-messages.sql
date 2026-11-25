-- ============================================================
-- Çobantaş — iletişim formu mesajları tablosu
-- Supabase > SQL Editor > New query > yapıştır > Run
--
-- NEDEN: Site Netlify'dan Vercel'e taşındı. Netlify Forms'un Vercel'de karşılığı
-- yok; form artık /api/iletisim fonksiyonuna gidiyor, o da gönderimi bu tabloya
-- yazıp ayrıca e-posta atıyor. Mesajlar yönetim panelinde listelenir.
--
-- GÜVENLİ ve TEKRAR ÇALIŞTIRILABİLİR.
--
-- E-POSTANI DEĞİŞTİRECEKSEN: Aşağıdaki 2 yerdeki adresi güncelle
-- (lock-rls.sql ile aynı adres olmalı).
-- ============================================================

-- 1) Tablo
create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  ad         text not null,
  soyad      text not null,
  email      text not null,
  telefon    text,
  aciklama   text not null,
  is_read    boolean not null default false
);

-- Panelde "en yeni en üstte" sıralaması için
create index if not exists contact_messages_created_at_idx
  on public.contact_messages (created_at desc);

-- 2) RLS
alter table public.contact_messages enable row level security;

-- YAZMA KURALI BİLİNÇLİ OLARAK YOK.
--   • Kayıt yalnızca /api/iletisim fonksiyonu üzerinden eklenir; o fonksiyon
--     service_role anahtarını kullanır ve service_role RLS'i baypas eder.
--   • anon'a INSERT verilmedi: verilse, herkese açık anon anahtarıyla doğrudan
--     tabloya sınırsız spam yazılabilirdi.
--   • projects tablosunun aksine herkese açık SELECT de YOK — bunlar özel mesajlar.

-- 3) Okuma / işaretleme / silme: yalnızca admin e-postası
drop policy if exists "contact_admin_all" on public.contact_messages;
create policy "contact_admin_all"
  on public.contact_messages for all
  to authenticated
  using      ((auth.jwt() ->> 'email') = 'kaaan3452@gmail.com')
  with check ((auth.jwt() ->> 'email') = 'kaaan3452@gmail.com');

-- 4) Kontrol
select tablename, policyname, cmd, roles
from pg_policies
where schemaname = 'public' and tablename = 'contact_messages';
