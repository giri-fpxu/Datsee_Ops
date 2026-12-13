import * as db from './db.js';
import { render as kasir, summaryHtml } from './kasir.js';
import { render as omzet } from './omzet.js';
import { render as prospek, kpiHtml } from './prospek.js';
import { render as konten, isOverdue } from './konten.js';
import { render as rencana, lewat } from './rencana.js';
import { render as notulen } from './notulen.js';
import { render as tim } from './tim.js';
import { render as arsip } from './docs.js';
import { initPasswordModal } from './password.js';

window.dtsDB = db; // dipakai editor dokumen (iframe, origin sama)
const card = (l, v, n = '') => `<div class="card"><span>${l}</span><b>${v}</b>${n ? `<span>${n}</span>` : ''}</div>`;
const VIEWS = {
  beranda: { t: 'Beranda', run: async el => {
    const [tx, pr, ct, tk] = await Promise.all(['transactions', 'prospects', 'content_items', 'tasks'].map(t => db.list(t)));
    const pub = ct.filter(x => x.status === 'Published').length, aktif = tk.filter(x => x.status !== 'Done');
    el.innerHTML = `<h1>Beranda</h1><p class="sub">Ringkasan kondisi utama datsee.</p>
      <h3 class="sec">Akuisisi</h3>${kpiHtml(pr, tx)}
      <h3 class="sec">Keuangan</h3>${summaryHtml(tx)}
      <h3 class="sec">Konten dan pekerjaan</h3><div class="cards">${card('Konten dipublikasi', `${pub} / ${ct.length}`, `${ct.filter(isOverdue).length} overdue`)}${card('Rencana kerja aktif', aktif.length, `${tk.filter(lewat).length} lewat tenggat`)}${card('Rencana selesai', `${tk.length - aktif.length} / ${tk.length}`)}</div>`;
  } },
  kasir:   { t: 'Kasir', run: kasir },
  prospek: { t: 'Prospek', run: prospek },
  omzet:   { t: 'Omzet', run: omzet },
  dokumen: { t: 'Dokumen Legal', run: el => { el.innerHTML = '<iframe src="documents.html" title="Dokumen legal"></iframe>'; } },
  arsip:   { t: 'Arsip Dokumen', run: arsip },
  konten:  { t: 'Kalender Konten', run: konten },
  rencana: { t: 'Rencana Kerja', run: rencana },
  notulen: { t: 'Notulen', run: notulen },
  tim:     { t: 'Tim', run: tim }
};
const $ = s => document.querySelector(s);
const nav = cur => { $('#nav').innerHTML = Object.entries(VIEWS).map(([k, v]) => `<a href="#${k}" class="${k === cur ? 'on' : ''}">${v.t}</a>`).join(''); };
async function route() {
  const k = VIEWS[location.hash.slice(1)] ? location.hash.slice(1) : 'beranda';
  nav(k);
  try { await VIEWS[k].run($('#view')); } catch (e) { $('#view').innerHTML = `<div class="card">Gagal memuat data: ${e.message}</div>`; }
}
async function mfa(mode) {
  $('#mfa').hidden = false;
  const msg = $('#mm');
  let id;
  try {
    if (mode === 'enroll') {
      const e = await db.mfaEnroll(); id = e.factorId;
      $('#mt').textContent = 'Aktifkan verifikasi 2 langkah';
      $('#mh').textContent = 'Pindai kode QR dengan aplikasi authenticator (Google Authenticator, Authy, 1Password, dan sejenisnya), lalu masukkan kode 6 digit. Simpan kunci manual di password manager sebagai cadangan.';
      $('#mq').src = e.qr; $('#mq').hidden = false;
      $('#ms').textContent = 'Kunci manual: ' + e.secret; $('#ms').hidden = false;
    } else {
      id = await db.mfaFactor();
      $('#mt').textContent = 'Verifikasi 2 langkah';
      $('#mh').textContent = 'Masukkan kode 6 digit dari aplikasi authenticator Anda.';
    }
  } catch (err) { msg.textContent = 'Gagal menyiapkan verifikasi: ' + err.message; }
  $('#mf').onsubmit = async e => {
    e.preventDefault();
    try { await db.mfaVerify(id, $('#mc').value.trim()); location.reload(); }
    catch (err) { msg.textContent = 'Kode salah atau kedaluwarsa. Coba lagi.'; $('#mc').value = ''; }
  };
  $('#mo').onclick = db.signOut;
}
async function boot() {
  await db.init();
  const s = await db.authState();
  if (s.step === 'login') {
    $('#login').hidden = false;
    $('#lf').onsubmit = async e => {
      e.preventDefault();
      try { await db.signIn($('#em').value, $('#pw').value); location.reload(); }
      catch (err) { $('#le').textContent = 'Email atau kata sandi salah.'; }
    };
    return;
  }
  if (s.step !== 'ok') return mfa(s.step);
  $('#app').hidden = false;
  $('#who').textContent = s.email;
  $('#out').hidden = db.isLocal();
  $('#out').onclick = db.signOut;
  $('#chg').hidden = db.isLocal();
  const openPw = initPasswordModal(s.email);
  if (sessionStorage.getItem('dtsRecovery')) { sessionStorage.removeItem('dtsRecovery'); openPw(); }
  $('#banner').hidden = !db.isLocal();
  addEventListener('hashchange', route);
  route();
}
boot();
