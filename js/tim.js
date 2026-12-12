import * as db from './db.js';
import { TEAM } from './team.js';
import { esc } from './format.js';

export async function render(el) {
  const [m0, tasks] = await Promise.all([db.list('members'), db.list('tasks')]);
  const mem = m0.slice().sort((a, b) => a.created_at.localeCompare(b.created_at));
  el.innerHTML = `<h1>Tim</h1><p class="sub">Anggota tim, jabatan, dan tanggung jawab. Klik nama, jabatan, atau tanggung jawab untuk mengubahnya (satu baris = satu tanggung jawab). Mengubah nama tidak mengubah penanggung jawab pada rencana kerja yang sudah ada.</p>
  ${mem.length ? '' : '<div class="card"><p class="hint" style="margin:0 0 8px">Belum ada data tim.</p><button class="pri" id="sd">Muat 5 co-founder dari profil</button></div>'}
  <div class="team">${mem.map(t => {
    const mine = tasks.filter(x => x.pj === t.nama), aktif = mine.filter(x => x.status !== 'Done').length;
    return `<div class="card"><b class="ed" contenteditable="true" data-id="${t.id}" data-f="nama" style="font-size:16px">${esc(t.nama)}</b><br>
      <span class="ed" contenteditable="true" data-id="${t.id}" data-f="jabatan">${esc(t.jabatan)}</span>
      <div class="ed" contenteditable="true" data-id="${t.id}" data-f="tugas" style="white-space:pre-line;margin:10px 0">${esc(t.tugas)}</div>
      <p class="hint">${aktif} tugas aktif dari ${mine.length} rencana kerja</p>
      <button data-pj="${esc(t.nama)}">Lihat tugas</button> <button data-del="${t.id}">Hapus</button></div>`;
  }).join('')}</div>
  <form class="card" id="f" style="margin-top:12px"><label>Nama<input name="nama" required></label><label>Jabatan<input name="jabatan"></label><label style="grid-column:1/-1">Tanggung jawab (satu baris per item)<textarea name="tugas" rows="3"></textarea></label><button class="pri">Tambah anggota</button></form>`;
  const sd = el.querySelector('#sd');
  if (sd) sd.onclick = async () => { for (const t of TEAM) await db.insert('members', { nama: t.nama, jabatan: t.jabatan, tugas: t.tugas.join('\n') }); render(el); };
  el.querySelector('#f').onsubmit = async e => {
    e.preventDefault();
    const f = e.target.elements;
    await db.insert('members', { nama: f.nama.value.trim(), jabatan: f.jabatan.value.trim(), tugas: f.tugas.value.trim() });
    render(el);
  };
  el.querySelectorAll('.ed[data-id]').forEach(x => x.onblur = async () => {
    const t = mem.find(r => r.id === x.dataset.id), v = (x.innerText ?? x.textContent).trim();
    if (v !== (t[x.dataset.f] || '')) await db.update('members', t.id, { [x.dataset.f]: v });
  });
  el.querySelectorAll('[data-pj]').forEach(b => b.onclick = () => { sessionStorage.setItem('dtsPj', b.dataset.pj); location.hash = '#rencana'; });
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Hapus anggota ini?')) { await db.remove('members', b.dataset.del); render(el); } });
}
