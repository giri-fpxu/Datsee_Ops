-- Data anggota tim yang bisa diedit. Jalankan jika schema.sql lama sudah pernah dijalankan.
create table members (
  id uuid primary key default gen_random_uuid(),
  nama text not null, jabatan text, tugas text,
  created_by uuid default auth.uid(), created_at timestamptz not null default now()
);
alter table members enable row level security;
create policy "tim datsee" on members for all to authenticated using (true) with check (true);
