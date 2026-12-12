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
