-- Jalankan di Supabase: SQL Editor > New query > Run
create table transactions (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null default current_date,
  klien text not null,
  paket text not null,
  deskripsi text,
  harga numeric not null default 0,
  diskon numeric not null default 0,
  dibayar numeric not null default 0,
  free boolean not null default false,          -- true = First Insight / Free Pilot (bukan omzet)
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
create table documents (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('INV','BAST','NDA','MOU')),
  number text not null unique,
  status text not null default 'Draf',
  transaction_id uuid references transactions(id) on delete set null,
  payload jsonb not null default '{}',
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table doc_counters (kind text, ym text, last int not null default 0, primary key (kind, ym));

-- Nomor dokumen berurutan, aman dipakai banyak orang bersamaan
create function next_doc_number(p_kind text) returns text
language plpgsql security definer set search_path = public as $$
declare v_ym text := to_char(now(), 'YYYY/MM'); v_n int;
begin
  insert into doc_counters(kind, ym, last) values (p_kind, v_ym, 1)
  on conflict (kind, ym) do update set last = doc_counters.last + 1 returning last into v_n;
  return p_kind || '/AG/' || v_ym || '/' || lpad(v_n::text, 3, '0');
end $$;
revoke all on function next_doc_number(text) from public;
grant execute on function next_doc_number(text) to authenticated;

-- Keamanan: hanya akun yang sudah login (diundang) yang boleh baca/tulis
alter table transactions enable row level security;
alter table documents enable row level security;
alter table doc_counters enable row level security;   -- tanpa policy: hanya lewat fungsi di atas
create policy "tim datsee" on transactions for all to authenticated using (true) with check (true);
create policy "tim datsee" on documents    for all to authenticated using (true) with check (true);
-- Tambahan untuk modul Prospek. Jalankan di Supabase SQL Editor jika schema.sql sudah pernah dijalankan.
create table prospects (
  id uuid primary key default gen_random_uuid(),
  tanggal date not null default current_date,
  usaha text not null,
  kanal text not null default 'Instagram',
  tahap text not null default 'Outreach'
    check (tahap in ('Outreach','Discovery','First Insight','Presentasi','Konversi','Tidak lanjut')),
  catatan text,
  created_by uuid default auth.uid(),
  created_at timestamptz not null default now()
);
alter table prospects enable row level security;
create policy "tim datsee" on prospects for all to authenticated using (true) with check (true);
-- Tambahan untuk Rencana Kerja, Kalender Konten, dan Notulen. Jalankan jika schema.sql lama sudah pernah dijalankan.
create table tasks (
  id uuid primary key default gen_random_uuid(),
  judul text not null, pj text, prioritas text default 'Sedang',
  status text not null default 'Rencana' check (status in ('Rencana','Proses','Review','Done')),
  tenggat date, catatan text,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
create table content_items (
  id uuid primary key default gen_random_uuid(),
  tanggal date, judul text not null, pilar text, funnel text, format text, kanal text, pj text,
  status text not null default 'Pending', catatan text,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
create table meetings (
  id uuid primary key default gen_random_uuid(),
  tanggal date, jenis text default 'Internal', topik text not null, peserta text, keputusan text, tindak_lanjut text,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
alter table tasks enable row level security;
alter table content_items enable row level security;
alter table meetings enable row level security;
create policy "tim datsee" on tasks for all to authenticated using (true) with check (true);
create policy "tim datsee" on content_items for all to authenticated using (true) with check (true);
create policy "tim datsee" on meetings for all to authenticated using (true) with check (true);
-- Data anggota tim yang bisa diedit. Jalankan jika schema.sql lama sudah pernah dijalankan.
create table members (
  id uuid primary key default gen_random_uuid(),
  nama text not null, jabatan text, tugas text,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
alter table members enable row level security;
create policy "tim datsee" on members for all to authenticated using (true) with check (true);
-- Wajibkan verifikasi 2 langkah (MFA) di level DATABASE.
-- Tanpa ini, orang yang punya email+sandi tapi belum lolos MFA tetap bisa membaca data lewat API.
do $$
declare t text;
begin
  foreach t in array array['transactions','documents','prospects','tasks','content_items','meetings','members'] loop
    execute format('drop policy if exists "tim datsee" on %I', t);
    execute format('drop policy if exists "tim datsee mfa" on %I', t);
    execute format($f$create policy "tim datsee mfa" on %I for all to authenticated
      using ((select auth.jwt()->>'aal') = 'aal2') with check ((select auth.jwt()->>'aal') = 'aal2')$f$, t);
  end loop;
end $$;

create or replace function next_doc_number(p_kind text) returns text
language plpgsql security definer set search_path = public as $$
declare v_ym text := to_char(now(), 'YYYY/MM'); v_n int;
begin
  if (auth.jwt()->>'aal') is distinct from 'aal2' then raise exception 'Verifikasi 2 langkah (MFA) diperlukan'; end if;
  insert into doc_counters(kind, ym, last) values (p_kind, v_ym, 1)
  on conflict (kind, ym) do update set last = doc_counters.last + 1 returning last into v_n;
  return p_kind || '/AG/' || v_ym || '/' || lpad(v_n::text, 3, '0');
end $$;
