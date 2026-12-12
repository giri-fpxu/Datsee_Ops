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
