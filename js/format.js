export const rp = n => 'Rp ' + Math.round(+n || 0).toLocaleString('id-ID');
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
export const today = () => new Date().toISOString().slice(0, 10);
export const tgl = d => d ? new Date(d).toLocaleDateString('id-ID', {day:'numeric', month:'short', year:'numeric'}) : '-';
