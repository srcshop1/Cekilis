-- ============================================================================
--  ÇEKİLİŞ SİTESİ — SUPABASE ŞEMASI
--  Supabase Dashboard > SQL Editor > New query  →  hepsini yapıştır  →  Run
--  (Tek seferde çalıştırılabilir, tekrar çalıştırmak da güvenlidir.)
-- ============================================================================

-- ---------------------------------------------------------------- TABLOLAR --
create table if not exists public.ayarlar (
  anahtar text primary key,
  deger   text not null
);

create table if not exists public.cekilisler (
  id              uuid primary key default gen_random_uuid(),
  baslik          text not null,
  aciklama        text not null default '',
  kazanan_sayisi  int  not null default 1 check (kazanan_sayisi between 1 and 100),
  bitis           timestamptz not null,
  kazananlar      jsonb,
  kazanan_aciklandi timestamptz,
  created_at      timestamptz not null default now()
);

create table if not exists public.kodlar (
  id           uuid primary key default gen_random_uuid(),
  cekilis_id   uuid not null references public.cekilisler(id) on delete cascade,
  kod          text not null unique,
  sans_artis   int  not null default 0 check (sans_artis between 0 and 100),
  kullanildi   boolean not null default false,
  kullanilma   timestamptz,
  isaretli     boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists kodlar_cekilis_idx on public.kodlar(cekilis_id);
create index if not exists kodlar_kod_idx on public.kodlar(kod);
create index if not exists kodlar_kullanildi_idx on public.kodlar(cekilis_id, kullanildi);

-- Yetkili şifresi (sadece veritabanında durur, tarayıcıya gönderilmez)
insert into public.ayarlar (anahtar, deger)
values ('admin_sifre', 'dTDSZZsrOob3tbzj')
on conflict (anahtar) do update set deger = excluded.deger;

-- -------------------------------------------------------------------- RLS --
-- Tüm tablolar kapalı; erişim yalnızca aşağıdaki view ve fonksiyonlar üzerinden.
alter table public.ayarlar    enable row level security;
alter table public.cekilisler enable row level security;
alter table public.kodlar      enable row level security;

-- ---------------------------------------------------------------- GÖRÜNÜM --
-- Herkesin görebileceği güvenli alanlar (kullanılmamış kodlar ASLA görünmez)

create or replace view public.v_cekilisler as
select
  c.id,
  c.baslik,
  c.aciklama,
  c.kazanan_sayisi,
  c.bitis,
  c.kazananlar,
  c.created_at,
  (c.bitis <= now()) as bitti,
  (select count(*)::int from public.kodlar k
     where k.cekilis_id = c.id and k.kullanildi) as katilimci_sayisi,
  (select count(*)::int from public.kodlar k
     where k.cekilis_id = c.id) as toplam_kod
from public.cekilisler c;

create or replace view public.v_katilimcilar as
select
  k.cekilis_id,
  k.kod,
  k.sans_artis,
  round((1.0 + (k.sans_artis::numeric / 100.0)), 3) as agirlik,
  k.kullanilma
from public.kodlar k
where k.kullanildi = true;

-- ------------------------------------------------------- YARDIMCI FONKSİYON --

create or replace function public._admin_ok(p_sifre text)
returns boolean
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select exists (
    select 1 from public.ayarlar
    where anahtar = 'admin_sifre' and deger = coalesce(p_sifre, '')
  );
$$;

create or replace function public._kod_uret()
returns text
language plpgsql
volatile
as $$
declare
  alfabe text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  govde  text := '';
  i int;
begin
  for i in 1..8 loop
    govde := govde || substr(alfabe, 1 + floor(random() * length(alfabe))::int, 1);
  end loop;
  return substr(govde, 1, 4) || '-' || substr(govde, 5, 4);
end;
$$;

-- ------------------------------------------------------- HERKESE AÇIK API --

-- Koda sahip kişi çekilişe katılır (tek kullanımlık kod)
-- p_cekilis verilirse kodun o çekilişe ait olduğu da doğrulanır.
drop function if exists public.cekilis_katil(text);

create or replace function public.cekilis_katil(p_kod text, p_cekilis uuid default null)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_kod  text := upper(btrim(coalesce(p_kod, '')));
  v_kayit public.kodlar;
  v_cekilis public.cekilisler;
begin
  if v_kod = '' then
    return jsonb_build_object('ok', false, 'mesaj', 'Lütfen bir kod gir.');
  end if;

  -- boşluk/tire toleransı: "abcd 1234" → "ABCD-1234"
  if position('-' in v_kod) = 0 and length(v_kod) = 8 then
    v_kod := substr(v_kod, 1, 4) || '-' || substr(v_kod, 5, 4);
  end if;

  select * into v_kayit from public.kodlar where kod = v_kod for update;

  if not found then
    return jsonb_build_object('ok', false, 'mesaj', 'Böyle bir kod bulunamadı. Kodu kontrol et.');
  end if;

  -- kod yalnızca oluşturulduğu çekilişte geçerlidir
  if p_cekilis is not null and v_kayit.cekilis_id <> p_cekilis then
    return jsonb_build_object(
      'ok', false,
      'mesaj', 'Bu kod başka bir çekilişe ait. Lütfen kodun ait olduğu çekilişe gir.'
    );
  end if;

  if v_kayit.kullanildi then
    return jsonb_build_object('ok', false, 'mesaj', 'Bu kod daha önce kullanılmış. Her kod yalnızca 1 kez geçerlidir.');
  end if;

  select * into v_cekilis from public.cekilisler where id = v_kayit.cekilis_id;

  if v_cekilis.bitis <= now() then
    return jsonb_build_object('ok', false, 'mesaj', 'Bu çekiliş sona erdi, artık katılım alınmıyor.');
  end if;

  update public.kodlar
     set kullanildi = true, kullanilma = now()
   where id = v_kayit.id;

  return jsonb_build_object(
    'ok', true,
    'mesaj', 'Çekilişe katıldın! Bol şans 🍀',
    'cekilis_id', v_cekilis.id,
    'kod', v_kod
  );
end;
$$;

-- Çekiliş bitince kazananları belirler (idempotent: yalnızca 1 kez hesaplanır)
create or replace function public.cekilis_kazananlari_hesapla(p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cekilis public.cekilisler;
  v_kazananlar jsonb;
begin
  select * into v_cekilis from public.cekilisler where id = p_id;

  if not found then
    return jsonb_build_object('ok', false, 'mesaj', 'Çekiliş bulunamadı.');
  end if;

  if v_cekilis.kazananlar is not null then
    return jsonb_build_object('ok', true, 'kazananlar', v_cekilis.kazananlar, 'hesaplandi', false);
  end if;

  if v_cekilis.bitis > now() then
    return jsonb_build_object('ok', false, 'mesaj', 'Çekiliş henüz bitmedi.');
  end if;

  -- Ağırlıklı, tekrarsız seçim (Efraimidis–Spirakis):
  -- anahtar = -ln(U) / ağırlık  →  en küçük anahtarlar kazanır; ağırlık büyükse şans artar.
  with adaylar as (
    select
      kod,
      -ln(greatest(random(), 1e-12))
        / greatest(1.0 + (sans_artis::numeric / 100.0), 0.0001) as anahtar
    from public.kodlar
    where cekilis_id = p_id and kullanildi = true
  ),
  secilen as (
    select kod, anahtar
    from adaylar
    order by anahtar
    limit greatest(1, v_cekilis.kazanan_sayisi)
  )
  select coalesce(to_jsonb(array_agg(kod order by anahtar)), '[]'::jsonb)
    into v_kazananlar
  from secilen;

  if v_kazananlar is null or jsonb_array_length(v_kazananlar) = 0 then
    return jsonb_build_object('ok', false, 'mesaj', 'Bu çekilişe hiç katılımcı olmadığı için kazanan belirlenemedi.');
  end if;

  update public.cekilisler
     set kazananlar = v_kazananlar,
         kazanan_aciklandi = now()
   where id = p_id and kazananlar is null;

  -- aynı anda başka bir istemci hesapladıysa onun sonucunu döndür (herkes aynı sonucu görsün)
  select kazananlar into v_kazananlar from public.cekilisler where id = p_id;

  return jsonb_build_object('ok', true, 'kazananlar', coalesce(v_kazananlar, '[]'::jsonb));
end;
$$;

-- -------------------------------------------------------- YETKİLİ FONKSİYONLARI --

create or replace function public.admin_giris(p_sifre text)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if public._admin_ok(p_sifre) then
    return jsonb_build_object('ok', true);
  end if;
  return jsonb_build_object('ok', false, 'mesaj', 'Şifre hatalı.');
end;
$$;

create or replace function public.admin_cekilis_olustur(
  p_sifre text,
  p_baslik text,
  p_aciklama text,
  p_kazanan_sayisi int,
  p_sure_dk int
)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_id uuid;
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  if coalesce(btrim(p_baslik), '') = '' then
    raise exception 'Çekiliş başlığı boş olamaz';
  end if;
  if p_sure_dk is null or p_sure_dk < 1 then
    raise exception 'Süre en az 1 dakika olmalı';
  end if;

  insert into public.cekilisler (baslik, aciklama, kazanan_sayisi, bitis)
  values (
    btrim(p_baslik),
    coalesce(p_aciklama, ''),
    greatest(1, least(100, coalesce(p_kazanan_sayisi, 1))),
    now() + make_interval(mins => p_sure_dk)
  )
  returning id into v_id;

  return jsonb_build_object('ok', true, 'id', v_id);
end;
$$;

create or replace function public.admin_cekilis_guncelle(p_sifre text, p_id uuid, p_alanlar jsonb)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_cekilis public.cekilisler;
  v_yeni_kazanan int;
  v_yeni_bitis timestamptz;
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;

  select * into v_cekilis from public.cekilisler where id = p_id;
  if not found then
    raise exception 'Çekiliş bulunamadı';
  end if;

  v_yeni_kazanan := coalesce((p_alanlar->>'kazanan_sayisi')::int, v_cekilis.kazanan_sayisi);
  v_yeni_kazanan := greatest(1, least(100, v_yeni_kazanan));

  if (p_alanlar->>'sure_dk') is not null then
    v_yeni_bitis := now() + make_interval(mins => greatest(1, (p_alanlar->>'sure_dk')::int));
  else
    v_yeni_bitis := v_cekilis.bitis;
  end if;

  update public.cekilisler set
    baslik         = coalesce(nullif(btrim(p_alanlar->>'baslik'), ''), baslik),
    aciklama       = coalesce(p_alanlar->>'aciklama', aciklama),
    kazanan_sayisi = v_yeni_kazanan,
    bitis          = v_yeni_bitis,
    -- kazanan sayısı değiştiyse veya süre yeniden başlatıldıysa sonuçları sıfırla
    kazananlar          = case
                             when v_yeni_kazanan <> v_cekilis.kazanan_sayisi then null
                             when v_yeni_bitis > now() then null
                             else kazananlar
                           end,
    kazanan_aciklandi   = case
                             when v_yeni_kazanan <> v_cekilis.kazanan_sayisi then null
                             when v_yeni_bitis > now() then null
                             else kazanan_aciklandi
                           end
  where id = p_id;

  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_bitir(p_sifre text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;

  update public.cekilisler
     set bitis = least(bitis, now())
   where id = p_id;

  return public.cekilis_kazananlari_hesapla(p_id);
end;
$$;

create or replace function public.admin_cekilis_sil(p_sifre text, p_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  delete from public.cekilisler where id = p_id;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_kod_olustur(p_sifre text, p_cekilis uuid, p_adet int)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_kod     text;
  v_i       int := 0;
  v_deneme  int;
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  if p_adet is null or p_adet < 1 or p_adet > 100 then
    raise exception 'Tek seferde 1 ile 100 arasında kod üretilebilir';
  end if;
  if not exists (select 1 from public.cekilisler where id = p_cekilis) then
    raise exception 'Çekiliş bulunamadı';
  end if;

  while v_i < p_adet loop
    v_deneme := 0;
    loop
      v_kod := public._kod_uret();
      exit when not exists (select 1 from public.kodlar where kod = v_kod);
      v_deneme := v_deneme + 1;
      if v_deneme > 100 then
        raise exception 'Benzersiz kod üretilemedi, tekrar dene';
      end if;
    end loop;

    insert into public.kodlar (cekilis_id, kod) values (p_cekilis, v_kod);
    v_i := v_i + 1;
  end loop;

  return jsonb_build_object('ok', true, 'adet', v_i);
end;
$$;

create or replace function public.admin_kod_listele(p_sifre text, p_cekilis uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_sonuc jsonb;
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;

  select coalesce(
           jsonb_agg(to_jsonb(s) order by s.created_at, s.kod),
           '[]'::jsonb
         )
    into v_sonuc
  from (
    select
      k.id,
      k.kod,
      k.sans_artis,
      k.kullanildi,
      k.kullanilma,
      k.isaretli,
      k.created_at,
      round(1.0 + (k.sans_artis::numeric / 100.0), 3) as agirlik
    from public.kodlar k
    where k.cekilis_id = p_cekilis
  ) s;

  return v_sonuc;
end;
$$;

create or replace function public.admin_kod_isaret(p_sifre text, p_kod_id uuid, p_isaretli boolean)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  update public.kodlar set isaretli = coalesce(p_isaretli, false) where id = p_kod_id;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_kod_sans(p_sifre text, p_kod_id uuid, p_sans int)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  if p_sans is null or p_sans < 0 or p_sans > 100 then
    raise exception 'Şans artışı 0 ile 100 arasında olmalı';
  end if;
  update public.kodlar set sans_artis = p_sans where id = p_kod_id;
  return jsonb_build_object('ok', true, 'sans_artis', p_sans);
end;
$$;

create or replace function public.admin_kod_sil(p_sifre text, p_kod_id uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  delete from public.kodlar where id = p_kod_id;
  return jsonb_build_object('ok', true);
end;
$$;

create or replace function public.admin_kodlari_temizle(p_sifre text, p_cekilis uuid)
returns jsonb
language plpgsql
security definer
set search_path = public, pg_temp
as $$
declare
  v_adet int;
begin
  if not public._admin_ok(p_sifre) then
    raise exception 'Yetkisiz erişim';
  end if;
  delete from public.kodlar where cekilis_id = p_cekilis;
  get diagnostics v_adet = row_count;
  return jsonb_build_object('ok', true, 'silinen', v_adet);
end;
$$;

-- --------------------------------------------------------------- YETKİLER --

do $$
begin
  if exists (select 1 from pg_roles where rolname = 'anon') then
    execute 'grant select on public.v_cekilisler, public.v_katilimcilar to anon';
    execute 'grant execute on all functions in schema public to anon';
  end if;
  if exists (select 1 from pg_roles where rolname = 'authenticated') then
    execute 'grant select on public.v_cekilisler, public.v_katilimcilar to authenticated';
    execute 'grant execute on all functions in schema public to authenticated';
  end if;
  if exists (select 1 from pg_roles where rolname = 'service_role') then
    execute 'grant all on all tables in schema public to service_role';
    execute 'grant execute on all functions in schema public to service_role';
  end if;
end $$;
