import * as db from './db.js';
import { esc, tgl } from './format.js';

// Halaman daftar generik: form tambah, filter, tabel dengan status dan teks yang bisa diedit langsung.
export async function crud(el, c) {
  const sf = c.status;
  const fld = f => {
    const a = f.opts ? `<select name="${f.n}">${f.opts.map(x => `<option>${esc(x)}</option>`).join('')}</select>`
      : f.area ? `<textarea name="${f.n}" rows="2"></textarea>`
      : `<input type="${f.t || 'text'}" name="${f.n}"${f.req ? ' required' : ''}${f.def ? ` value="${f.def}"` : ''}>`;
    return `<label${f.wide ? ' style="grid-column:1/-1"' : ''}>${f.l}${a}</label>`;
  };
  const pre = sessionStorage.getItem('dtsPj'); sessionStorage.removeItem('dtsPj');
  el.innerHTML = `<h1>${c.title}</h1><p class="sub">${c.sub}</p>
  <form class="card" id="f">${c.fields.map(fld).join('')}<button class="pri">${c.add}</button></form>
  <div class="flt">${(c.filters || []).map(x => `<label>${x.l}<select data-fl="${x.n}"><option value="">Semua</option>${x.opts.map(o => `<option${o === pre && x.n === 'pj' ? ' selected' : ''}>${esc(o)}</option>`).join('')}</select></label>`).join('')}</div>
  <div id="seed"></div>
  <div class="tw"><table><thead><tr>${c.cols.map(x => `<th>${x.l}</th>`).join('')}<th></th></tr></thead><tbody id="rows"></tbody></table></div>
  <p class="hint">Klik teks di tabel untuk mengubahnya langsung.</p>`;
  const f = el.querySelector('#f');
  f.onsubmit = async e => {
    e.preventDefault();
    const row = {};
    c.fields.forEach(x => { const v = f.elements[x.n].value.trim(); row[x.n] = x.t === 'date' && !v ? null : v; });
    await db.insert(c.table, row);
    f.reset(); load();
  };
  el.querySelectorAll('[data-fl]').forEach(s => s.onchange = () => load());
  async function load() {
    let rows = await db.list(c.table);
    const total = rows.length;
    el.querySelectorAll('[data-fl]').forEach(s => { if (s.value) rows = rows.filter(r => (r[s.dataset.fl] || '').includes(s.value)); });
    if (c.cmp) rows.sort(c.cmp);
    el.querySelector('#seed').innerHTML = !total && c.seed ? `<div class="card"><p class="hint" style="margin:0 0 8px">${c.seed.hint}</p><button class="pri" id="sd">${c.seed.label}</button></div>` : '';
    if (!total && c.seed) el.querySelector('#sd').onclick = async () => { for (const r of c.seed.rows) await db.insert(c.table, r); load(); };
    el.querySelector('#rows').innerHTML = rows.length ? rows.map(r => `<tr>${c.cols.map(x => {
      if (sf && x.n === sf.n) return `<td><select data-s="${r.id}" class="badge b-${sf.cls(r[x.n])}">${sf.opts.map(o => `<option${o === r[x.n] ? ' selected' : ''}>${o}</option>`).join('')}</select>${sf.flag && sf.flag(r) ? ` <span class="badge b-warn">${sf.flag(r)}</span>` : ''}</td>`;
      if (x.date) return `<td>${tgl(r[x.n])}</td>`;
      return `<td contenteditable="true" data-f="${x.n}" data-id="${r.id}">${esc(r[x.n])}</td>`;
    }).join('')}<td class="r"><button data-del="${r.id}">Hapus</button></td></tr>`).join('') : `<tr><td colspan="${c.cols.length + 1}" class="hint">${total ? 'Tidak ada data untuk filter ini.' : 'Belum ada data.'}</td></tr>`;
    el.querySelectorAll('[data-s]').forEach(s => s.onchange = async () => { await db.update(c.table, s.dataset.s, { [sf.n]: s.value }); load(); });
    el.querySelectorAll('td[contenteditable]').forEach(td => {
      const r = rows.find(x => x.id === td.dataset.id);
      td.onblur = async () => { const v = td.textContent.trim(); if (v !== (r[td.dataset.f] || '')) await db.update(c.table, r.id, { [td.dataset.f]: v }); };
    });
    el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => { if (confirm('Hapus data ini?')) { await db.remove(c.table, b.dataset.del); load(); } });
  }
  load();
}
