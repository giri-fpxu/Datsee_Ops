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
