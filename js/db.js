import { CONFIG } from './config.js';
let sb = null;
export const isLocal = () => !sb;

export async function init() {
  if (!CONFIG.supabaseUrl || !CONFIG.supabaseAnonKey) return;
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  sb = createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey);
    // Link pemulihan dari email: tandai agar modal Ganti Password dibuka setelah verifikasi MFA selesai.
  sb.auth.onAuthStateChange(ev => { if (ev === 'PASSWORD_RECOVERY') sessionStorage.setItem('dtsRecovery', '1'); });
}

const rd = t => { try { return JSON.parse(localStorage.getItem('dts:' + t) || '[]'); } catch (_) { return []; } };
const wr = (t, v) => { try { localStorage.setItem('dts:' + t, JSON.stringify(v)); } catch (_) {} };
const ok = ({ data, error }) => { if (error) throw error; return data; };

export async function list(t) {
  if (sb) return ok(await sb.from(t).select('*').order('created_at', { ascending: false }));
  return rd(t).sort((a, b) => b.created_at.localeCompare(a.created_at));
}
export async function insert(t, row) {
  if (sb) return ok(await sb.from(t).insert(row).select().single());
  const r = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() };
  wr(t, [...rd(t), r]); return r;
}
export async function update(t, id, patch) {
  if (sb) return ok(await sb.from(t).update(patch).eq('id', id).select().single());
  wr(t, rd(t).map(r => r.id === id ? { ...r, ...patch } : r));
}
export async function remove(t, id) {
  if (sb) { ok(await sb.from(t).delete().eq('id', id)); return; }
  wr(t, rd(t).filter(r => r.id !== id));
}
export async function session() {
  if (!sb) return { email: 'Mode lokal' };
  const { data } = await sb.auth.getSession();
  return data.session ? { email: data.session.user.email } : null;
}
export async function signIn(email, password) {
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) throw error;
}
export async function signOut() { if (sb) await sb.auth.signOut(); location.reload(); }

export async function nextNumber(kind) {
  if (sb) { const { data, error } = await sb.rpc('next_doc_number', { p_kind: kind }); if (error) throw error; return data; }
  const d = new Date(), ym = `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`, k = 'dts:cnt:' + kind + ym;
  const n = (+localStorage.getItem(k) || 0) + 1; localStorage.setItem(k, n);
  return `${kind}/AG/${ym}/${String(n).padStart(3, '0')}`;
}

// ---- Verifikasi 2 langkah (TOTP) ----
// step: login -> (enroll | verify) -> ok. Data baru bisa diakses setelah level aal2 (dipaksa juga oleh database, lihat db/005_mfa.sql).
export async function authState() {
  if (!sb) return { step: 'ok', email: 'Mode lokal' };
  const { data: { session } } = await sb.auth.getSession();
  if (!session) return { step: 'login' };
  const { data: a, error } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  if (a.currentLevel === 'aal2') return { step: 'ok', email: session.user.email };
  return { step: a.nextLevel === 'aal2' ? 'verify' : 'enroll', email: session.user.email };
}
export async function mfaFactor() {
  const { data, error } = await sb.auth.mfa.listFactors();
  if (error) throw error;
  return (data.totp || [])[0]?.id;
}
export async function mfaEnroll() {
  const { data: f } = await sb.auth.mfa.listFactors();
  for (const x of (f.all || []).filter(x => x.factor_type === 'totp' && x.status === 'unverified')) await sb.auth.mfa.unenroll({ factorId: x.id });
  const { data, error } = await sb.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'datsee' });
  if (error) throw error;
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}
export async function mfaVerify(factorId, code) {
  const { data: ch, error: e1 } = await sb.auth.mfa.challenge({ factorId });
  if (e1) throw e1;
  const { error } = await sb.auth.mfa.verify({ factorId, challengeId: ch.id, code });
  if (error) throw error;
}

export async function updatePassword(password) {
  const { data, error } = await sb.auth.updateUser({ password });
  if (error) throw error;
  return data;
}