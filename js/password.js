import * as db from './db.js';

const $ = s => document.querySelector(s);

// Mengaktifkan modal Ganti Password. Mengembalikan fungsi open() agar bisa dipanggil dari tempat lain.
export function initPasswordModal(email) {
  const modal = $('#pwm'), form = $('#pwf'), msg = $('#pwmsg'), p1 = $('#pw1'), p2 = $('#pw2'), btn = $('#pws');
  const say = (t, ok) => { msg.textContent = t || ''; msg.className = t ? (ok ? 'ok' : 'err') : ''; };
  const reset = () => {
    form.reset(); say('');
    [p1, p2].forEach(i => { i.type = 'password'; });
    document.querySelectorAll('[data-eye]').forEach(b => b.classList.remove('on'));
    btn.disabled = false; btn.textContent = 'Simpan Password';
  };
  const close = () => { modal.hidden = true; reset(); };
  const open = () => { reset(); $('#pwe').value = email; modal.hidden = false; p1.focus(); };

  $('#chg').onclick = open;
  $('#pwx').onclick = close;
  modal.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  document.querySelectorAll('[data-eye]').forEach(b => b.onclick = () => {
    const i = $('#' + b.dataset.eye), show = i.type === 'password';
    i.type = show ? 'text' : 'password';
    b.classList.toggle('on', show);
    b.setAttribute('aria-label', show ? 'Sembunyikan password' : 'Tampilkan password');
  });

  form.onsubmit = async e => {
    e.preventDefault();
    const a = p1.value, b = p2.value;
    if (!a || !b) return say('Kedua kolom wajib diisi.');
    if (a.length < 6) return say('Password minimal 6 karakter.');
    if (a !== b) return say('Password baru dan konfirmasi tidak sama.');
    btn.disabled = true; btn.textContent = 'Menyimpan...'; say('');
    try {
      await db.updatePassword(a);
      say('Password berhasil diperbarui. Gunakan password baru ini untuk login berikutnya.', true);
      p1.value = p2.value = '';
      setTimeout(close, 1500);
    } catch (err) {
      say(err && err.message ? err.message : 'Gagal memperbarui password. Coba lagi.');
      btn.disabled = false; btn.textContent = 'Simpan Password';
    }
  };
  return open;
}