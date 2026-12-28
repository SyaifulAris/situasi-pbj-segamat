import { PENYAKIT, KAT, SURVELAN, JENIS_FAIL, kenalFail, bacaHelaian, jana, mingguan, kedudukan, perubahan, ringkasanWA, julatME, fmtTarikh, tajuk, normal } from './proses.js';
import { bar } from './carta.js';
import { Peta, WARNA } from './peta.js';
import { ambil, simpan, padamSemua } from './stor.js';

const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = n => n == null ? '–' : Number(n).toLocaleString('en-US');
const MUKIM = ['BEKOK', 'BULOH KASAP', 'CHAAH', 'GEMAS', 'GEMEREH', 'JABI', 'JEMENTAH', 'LABIS', 'POGOH', 'SERMIN', 'SG. SEGAMAT'];
const TAB = ['dashboard', 'graf', 'peta', 'kes', 'kongsi', 'data'];
let D = null, F = null, G, geo, betul = {}, sejarah = [], peta = null, pilihan = {};
const U = { mod: 'kum', surv: true, graf: '*', waPenuh: true, buka: new Set(), alamat: new Set(), kesJenis: '' };

async function mula() {
  [G, geo] = await Promise.all(['data/lokaliti.json', 'data/mukim.geojson'].map(u => fetch(u).then(r => r.json())));
  F = await ambil('fail'); betul = await ambil('betul') || {}; sejarah = await ambil('sejarah') || [];
  if (F) D = jana(F, G, betul, sejarah);
  slot(); laluan(); addEventListener('hashchange', laluan); ikat(); sw();
}
function laluan() {
  let t = location.hash.slice(1); if (!TAB.includes(t)) t = 'dashboard'; if (!D) t = 'data';
  $$('.nav a').forEach(a => { const x = a.dataset.tab === t; a.classList.toggle('aktif', x); x ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  TAB.forEach(x => $('#t-' + x).hidden = x !== t);
  $('#status').textContent = D ? `ME${D.me}/${D.tahun} · ${julatME(D.tahun, D.me)}` : 'Masukkan 4 fail untuk bermula';
  if (D) ({ dashboard, graf, peta: lukisPeta, kes: lukisKes, kongsi, data: semakan })[t](); else $('#semak').innerHTML = '';
  scrollTo(0, 0);
}

// ---------- Dashboard ----------
const trend = x => { const c = perubahan(x.kum, x.kumLalu); return !c ? '' : `${D.tahun - 1}: ${nf(x.kumLalu)}${c.t === 'sama' ? '' : ` <span class="${c.n > 0 ? 'naik' : 'turun'}">${c.a} ${c.t}</span>`}`; };
function dashboard() {
  const P = Object.values(D.p), not = P.filter(x => x.sumber === '203' && !SURVELAN.includes(x.id)), s = (k, a = not) => a.reduce((q, x) => q + (x[k] || 0), 0);
  const top = kedudukan(D, U.mod, U.surv).slice(0, 10), mk = top[0]?.[U.mod] || 1, wk = mingguan(D, '*');
  const sk = {}; D.kes.forEach(k => { if (MUKIM.includes(k.mukim)) { const o = sk[k.mukim] ??= { a: 0, b: 0 }; o.a++; if (k.me === D.me) o.b++; } });
  const awas = D.semak.filter(x => x.tahap === 'awas').length;
  $('#t-dashboard').innerHTML = `
  <div class="kpi">
    <div><span>Notifikasi ME${D.me}</span><b>${nf(s('mg'))}</b><span>tidak termasuk ILI/AGE</span></div>
    <div><span>Kumulatif ${D.tahun}</span><b>${nf(s('kum'))}</b><span>${D.tahun - 1}: ${nf(s('kumLalu'))}</span></div>
    <div><span>AGE ME${D.me}</span><b>${nf(D.p.age.mg)}</b><span>kumulatif ${nf(D.p.age.kum)}</span></div>
    <div><span>Kematian ${D.tahun}</span><b>${nf(s('mati', P))}</b><span>${D.tahun - 1}: ${nf(s('matiLalu', P))}</span></div>
  </div>
  ${awas ? `<div class="nota">${awas} perkara dalam fail perlu disemak. <button class="pautan" data-ke="data">Lihat semakan data</button></div>` : ''}
  <div class="dua"><div class="kad"><div class="kepala"><h2>10 penyakit tertinggi Daerah Segamat</h2>
    <div class="seg" role="group" aria-label="Asas susunan"><button data-mod="kum" aria-pressed="${U.mod === 'kum'}">Kumulatif</button><button data-mod="mg" aria-pressed="${U.mod === 'mg'}">Minggu ini</button></div></div>
    <label class="cek"><input type="checkbox" id="surv" ${U.surv ? 'checked' : ''}> Termasuk ILI dan AGE</label>
    <ol class="top">${top.map((x, i) => `<li class="${i < 3 ? 'tiga' : ''}"><span class="no">${i + 1}</span><span class="nm">${esc(KAT[x.id].nama)}</span><span class="v">${nf(x[U.mod])}</span><span class="tr"><i style="width:${(x[U.mod] / mk * 100).toFixed(1)}%"></i></span><span class="s">${U.mod === 'kum' ? trend(x) : 'kumulatif ' + nf(x.kum)}</span></li>`).join('') || '<li>Tiada kes</li>'}</ol></div>
  <div><div class="kad"><div class="kepala"><h2>Kes linelisting mengikut minggu epid</h2><button class="butang kecil" data-ke="graf">Semua graf</button></div>${cartaMinggu(wk, Math.min(560, innerWidth - 56), 230)}</div>
    <div class="kad"><div class="kepala"><h2>Kes mengikut mukim</h2><button class="butang kecil" data-ke="peta">Buka peta</button></div>
    <table><tr><th>Mukim</th><th class="n">ME${D.me}</th><th class="n">Kumulatif</th></tr>${Object.entries(sk).sort((a, b) => b[1].a - a[1].a).map(([m, v]) => `<tr><td><button class="pautan" data-mukim="${m}">${tajuk(m)}</button></td><td class="n">${v.b}</td><td class="n">${v.a}</td></tr>`).join('')}</table>
    <p class="kecil">Kes linelisting sahaja. Mukim dianggar daripada alamat.</p></div></div></div>
  <div class="kad"><h2>Semua penyakit dilaporkan</h2><div class="skrol"><table><tr><th>Penyakit</th><th class="n">ME${D.me}</th><th class="n">Kum. ${D.tahun}</th><th class="n">Kum. ${D.tahun - 1}</th><th class="n">Kematian</th></tr>
    ${P.filter(x => x.kum || x.kumLalu || x.id === 'mers').sort((a, b) => b.kum - a.kum).map(x => `<tr><td>${esc(KAT[x.id].nama)}</td><td class="n">${nf(x.mg)}</td><td class="n"><b>${nf(x.kum)}</b></td><td class="n">${nf(x.kumLalu)}</td><td class="n">${nf(x.mati)}</td></tr>`).join('')}</table></div>
    <p class="kecil">Sumber: Epid 203; URTI daripada laporan klinik kesihatan; PUI MERS-CoV daripada linelisting.</p></div>`;
}
const cartaMinggu = (a, W, H, ringkas) => `<div class="carta">${bar(a.map((v, i) => ({ w: i + 1, x: 'ME' + (i + 1), v })), { W, H, sorot: D.me - 1, ringkas })}</div>`;

// ---------- Graf ----------
const adaKes = () => PENYAKIT.filter(p => D.kes.some(k => k.id === p.id)).sort((a, b) => D.kes.filter(k => k.id === b.id).length - D.kes.filter(k => k.id === a.id).length);
function graf() {
  const L = adaKes(), lebar = Math.min(1100, innerWidth - 50), S = SURVELAN.filter(s => D.kk[s]);
  let isi;
  if (S.includes(U.graf)) {
    const r = D.sejarah.filter(x => x.tahun === D.tahun && x[U.graf]);
    isi = `<div class="carta">${bar(r.map(x => ({ w: x.me, x: 'ME' + x.me, v: x[U.graf].mg })), { W: lebar, H: 280, sorot: r.findIndex(x => x.me === D.me) })}</div><p class="kecil">Fail ${KAT[U.graf].nama} hanya mengandungi angka minggu semasa dan jumlah terkumpul. Graf ini bertambah satu minggu setiap kali data dikemas kini pada peranti ini.</p>${jadualKK(U.graf)}`;
  } else { const w = mingguan(D, U.graf), mk = Math.max(...w); isi = cartaMinggu(w, lebar, 300) + `<p>Jumlah ${nf(w.reduce((a, b) => a + b, 0))} kes. Puncak ${mk} kes pada ME${w.flatMap((v, i) => v === mk ? [i + 1] : []).slice(0, 4).join(', ')}. Minggu ini ${w[D.me - 1]} kes.</p>`; }
  $('#t-graf').innerHTML = `<div class="kad"><div class="kepala"><h2>Kes mengikut minggu epid, ${D.tahun}</h2><select id="g-sakit" aria-label="Pilih penyakit"><option value="*">Semua linelisting</option>${[...L, ...S.map(s => KAT[s])].map(p => `<option value="${p.id}" ${p.id === U.graf ? 'selected' : ''}>${esc(p.nama)}</option>`).join('')}</select></div>${isi}<p class="kecil">Bar oren ialah minggu semasa (ME${D.me}).</p></div>
  <div class="kecilgrid">${L.map(p => { const w = mingguan(D, p.id); return `<div class="kad"><h3><button class="pautan" data-graf="${p.id}">${esc(p.nama)}</button><span>${w.reduce((a, b) => a + b, 0)}</span></h3>${cartaMinggu(w, 300, 110, true)}</div>`; }).join('')}</div>`;
}
const jadualKK = s => `<table><tr><th>Klinik kesihatan</th><th class="n">ME${D.me}</th><th class="n">Kumulatif</th></tr>${[...D.kk[s]].sort((a, b) => b.mg - a.mg || b.kum - a.kum).map(k => `<tr><td>${esc(tajuk(k.kk))}</td><td class="n">${nf(k.mg)}</td><td class="n">${nf(k.kum)}</td></tr>`).join('')}</table>`;

// ---------- Peta ----------
function lukisPeta(zum) {
  const S = SURVELAN.filter(s => D.kk[s]), q = pilihan;
  q.sakit ??= '*'; q.masa ??= 'kum'; q.mukim ??= ''; const kk = S.includes(q.sakit); if (kk && q.masa === '4') q.masa = 'kum';
  $('#p-sakit').innerHTML = `<option value="*">Semua linelisting</option>` + [...adaKes(), ...S.map(s => KAT[s])].map(p => `<option value="${p.id}">${esc(p.nama)}</option>`).join('');
  $('#p-masa').innerHTML = `<option value="kum">Kumulatif ${D.tahun}</option>${kk ? '' : `<option value="4">4 minggu terkini</option>`}<option value="1">Minggu ini (ME${D.me})</option>`;
  $('#p-mukim').innerHTML = '<option value="">Seluruh Daerah Segamat</option>' + MUKIM.map(m => `<option value="${m}">Mukim ${tajuk(m)}</option>`).join('');
  $('#p-sakit').value = q.sakit; $('#p-masa').value = q.masa; $('#p-mukim').value = q.mukim;
  if (!peta) { peta = new Peta($('#peta'), geo, m => { q.mukim = q.mukim === m ? '' : m; lukisPeta(true); }); zum = true; }
  peta.saiz();
  const kes = kk ? [] : D.kes.filter(k => (q.sakit === '*' || k.id === q.sakit) && (q.masa === 'kum' || (k.me && k.me <= D.me && k.me > D.me - +q.masa)));
  const kira = {}, fasil = kk ? D.kk[q.sakit].map(x => ({ ...x, m: G.kk[x.kk], v: q.masa === '1' ? x.mg : x.kum })) : [];
  kes.forEach(k => { const m = k.mukim || '?'; kira[m] = (kira[m] || 0) + 1; }); fasil.forEach(x => { const m = x.m || '?'; kira[m] = (kira[m] || 0) + x.v; });
  const dlm = Object.fromEntries(MUKIM.map(m => [m, kira[m] || 0])), h = peta.lukis(dlm, q.mukim, zum === true);
  const susun = (o, n = 99) => Object.entries(o).sort((a, b) => b[1] - a[1]).slice(0, n);
  const jml = Object.values(kira).reduce((a, b) => a + b, 0), nm = q.sakit === '*' ? 'Semua linelisting' : KAT[q.sakit].nama;
  const leg = `<div class="legenda"><span><i style="background:${WARNA[0]}"></i>0</span>${h.map((v, i) => `<span><i style="background:${WARNA[i + 1]}"></i>${nf(v)}${h[i + 1] ? (h[i + 1] - 1 > v ? '–' + nf(h[i + 1] - 1) : '') : '+'}</span>`).join('')}</div>`;
  let o = `<h2>${q.mukim ? 'Mukim ' + tajuk(q.mukim) : 'Daerah Segamat'}</h2><p><b>${esc(nm)}</b>: ${nf(q.mukim ? kira[q.mukim] || 0 : jml)} kes</p>${leg}`;
  if (!q.mukim) {
    o += `<table><tr><th>Mukim</th><th class="n">Kes</th></tr>${susun(dlm).map(([m, v]) => `<tr><td><button class="pautan" data-mukim="${m}">${tajuk(m)}</button></td><td class="n">${nf(v)}</td></tr>`).join('')}${kira['?'] ? `<tr><td>Belum dikenal pasti <button class="pautan" data-ke="data">betulkan</button></td><td class="n">${kira['?']}</td></tr>` : ''}${kira.LUAR ? `<tr><td>Luar daerah</td><td class="n">${kira.LUAR}</td></tr>` : ''}</table>`;
  } else {
    o += `<button class="butang kecil" data-mukim="">Kembali ke seluruh daerah</button>`;
    if (kk) o += `<table><tr><th>Klinik</th><th class="n">Kes</th></tr>${fasil.filter(x => x.m === q.mukim).map(x => `<tr><td>${esc(tajuk(x.kk))}</td><td class="n">${nf(x.v)}</td></tr>`).join('') || '<tr><td>Tiada klinik dalam laporan</td><td></td></tr>'}</table>`;
    else {
      const a = kes.filter(k => k.mukim === q.mukim), jp = {}, lk = {}; a.forEach(k => { jp[KAT[k.id].nama] = (jp[KAT[k.id].nama] || 0) + 1; const l = k.lokaliti || 'Tidak dinyatakan'; lk[l] = (lk[l] || 0) + 1; });
      if (q.sakit === '*') o += `<h3 style="margin-top:12px">Penyakit</h3><table>${susun(jp).map(([x, v]) => `<tr><td>${esc(x)}</td><td class="n">${v}</td></tr>`).join('') || '<tr><td>Tiada kes</td></tr>'}</table>`;
      o += `<h3 style="margin-top:12px">Lokaliti</h3><table>${susun(lk, 25).map(([x, v]) => `<tr><td>${esc(tajuk(x))}</td><td class="n">${v}</td></tr>`).join('') || '<tr><td>Tiada kes</td></tr>'}</table>`;
    }
  }
  o += `<p class="kecil">${kk ? 'Dipeta mengikut lokasi klinik yang melapor, bukan alamat pesakit.' : 'Mukim dianggar daripada alamat dalam linelisting.'}</p>`;
  $('#p-sisi').innerHTML = o;
}

// ---------- Kes terbaru ----------
const kunci = k => `${k.id}-${k.me}-${k.ur}`;
const gmap = (a, sat) => { const q = encodeURIComponent(/SEGAMAT/i.test(a) ? `${a}, Johor, Malaysia` : `${a}, Segamat, Johor, Malaysia`); return sat ? `https://www.google.com/maps?q=${q}&t=k&z=19` : `https://www.google.com/maps/search/?api=1&query=${q}`; };
const terbaru = id => D.kes.filter(k => k.id === id).sort((a, b) => (b.me || 0) - (a.me || 0) || (b.tkh || 0) - (a.tkh || 0) || b.ur - a.ur);
function kadKes(k) {
  const sulit = KAT[k.id].sulit && !U.alamat.has(kunci(k)), al = k.alamat;
  const um = !k.umur ? '' : /[A-Z]/i.test(k.umur) ? k.umur.toLowerCase() : k.umur + ' tahun', j = { L: 'Lelaki', P: 'Perempuan' }[k.j];
  const pau = (a, t, s) => `<a class="butang kecil" target="_blank" rel="noopener noreferrer" href="${gmap(a, s)}">${t}</a>`;
  return `<div class="kes"><div><span class="cip ${k.me === D.me ? 'baru' : ''}">${k.me ? 'ME' + k.me : 'Tanpa ME'}</span>${k.mukim ? `<span class="cip">${k.mukim === 'LUAR' ? 'Luar daerah' : tajuk(k.mukim)}</span>` : ''}${k.mati ? '<span class="cip mati">Mati</span>' : ''}</div>
  <p class="m">${[um, j, k.tkh ? 'notifikasi ' + fmtTarikh(k.tkh) : ''].filter(Boolean).join(' · ')}${KAT[k.id].nama.toUpperCase() !== k.jenis && k.jenis && !/^(HFMD|DENGUE\/DHF|HIV|MELIOIDOSIS|LEPTOSPIROSIS|MEASLES|FOOD POISONING|GONORRHOEA|PUI)/.test(k.jenis) ? `<br>${esc(k.jenis)}` : ''}</p>
  ${!al ? '<p class="a">Alamat tiada dalam linelisting</p>' : sulit ? `<p class="a">Alamat disembunyikan</p><div class="tindak"><button class="butang kecil" data-alamat="${kunci(k)}">Tunjuk alamat</button></div>` : `<p class="a">${esc(al)}</p><div class="tindak">${pau(al, 'Google Maps')}${pau(al, 'Satelit', 1)}</div>`}
  ${k.alamat2 && k.alamat2 !== al ? `<p class="m">Kejadian: ${esc(k.alamat2)}</p><div class="tindak">${pau(k.alamat2, 'Peta tempat kejadian')}</div>` : ''}
  <p class="m">${esc([tajuk(k.punca), k.hasil && k.id !== 'melio' ? 'Keputusan: ' + tajuk(k.hasil) : ''].filter(Boolean).join(' · '))}</p></div>`;
}
function lukisKes() {
  const L = adaKes(), S = SURVELAN.filter(s => D.kk[s]), pilih = L.filter(p => !U.kesJenis || p.id === U.kesJenis);
  $('#t-kes').innerHTML = `<div class="kad"><div class="kepala"><h2>Kes terbaru setiap penyakit</h2><select id="k-sakit" aria-label="Tapis penyakit"><option value="">Semua penyakit</option>${[...L, ...S.map(s => KAT[s])].map(p => `<option value="${p.id}" ${p.id === U.kesJenis ? 'selected' : ''}>${esc(p.nama)}</option>`).join('')}</select></div>
  <p class="kecil">5 kes terkini bagi setiap penyakit, tanpa nama. Buka alamat dalam Google Maps untuk melihat persekitaran rumah. Alamat yang tidak lengkap mungkin menunjukkan lokasi hampir sahaja.</p></div>
  ${pilih.map(p => { const a = terbaru(p.id), b = U.buka.has(p.id); return `<div class="kad"><div class="kepala"><h2>${esc(p.nama)}</h2><span class="kecil">${b ? a.length : Math.min(5, a.length)} daripada ${a.length} kes</span></div><div class="kesgrid">${a.slice(0, b ? 999 : 5).map(kadKes).join('')}</div>${a.length > 5 ? `<button class="butang kecil" style="margin-top:10px" data-buka="${p.id}">${b ? 'Tunjuk 5 sahaja' : `Tunjuk semua ${a.length} kes`}</button>` : ''}</div>`; }).join('')}
  ${S.filter(s => !U.kesJenis || s === U.kesJenis).map(s => `<div class="kad"><h2>${KAT[s].nama} mengikut klinik kesihatan</h2>${jadualKK(s)}<p class="kecil">Fail ini hanya mengandungi jumlah setiap klinik, tiada senarai kes individu.</p></div>`).join('')}
  ${!U.kesJenis && !D.kes.some(k => k.id === 'mers') ? `<div class="kad"><h2>PUI MERS-CoV</h2><p>Tiada kes PUI MERS-CoV bertarikh ${D.tahun} dalam linelisting.</p>${D.mersLama ? `<p class="kecil">${D.mersLama} rekod lama dalam fail tidak dikira.</p>` : ''}</div>` : ''}`;
}

// ---------- WhatsApp ----------
function kongsi() {
  const t = ringkasanWA(D, U.waPenuh);
  $('#t-kongsi').innerHTML = `<div class="kad"><div class="kepala"><h2>Ringkasan untuk WhatsApp</h2><div class="seg" role="group" aria-label="Panjang ringkasan"><button data-wa="1" aria-pressed="${U.waPenuh}">Penuh</button><button data-wa="0" aria-pressed="${!U.waPenuh}">Pendek</button></div></div>
  <div class="tindak"><button class="butang" id="salin" type="button">Salin ringkasan</button><a class="butang wa" target="_blank" rel="noopener noreferrer" href="https://wa.me/?text=${encodeURIComponent(t)}">Hantar ke WhatsApp</a>${navigator.share ? '<button class="butang" id="kongsi" type="button">Kongsi</button>' : ''}</div>
  <pre id="teks">${esc(t).replace(/\*([^*\n]+)\*/g, '<b>$1</b>').replace(/_\(([^_\n]+)\)_/g, '<i>($1)</i>')}</pre><p class="kecil">Angka sahaja. Tiada nama, alamat atau butiran individu.</p></div>`;
}
async function salin() {
  const t = ringkasanWA(D, U.waPenuh);
  try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  toast('Ringkasan disalin');
}

// ---------- Kemas kini ----------
let tunggu = {};
function slot() {
  $('#slot').innerHTML = JENIS_FAIL.map(j => { const a = tunggu[j.id]; return `<li class="${a ? 'ada' : ''}"><span class="t">${a ? '✓' : ''}</span><span><b>${j.nama}</b><small>${esc(a ? a.nama + (a.me ? ` (ME${a.me})` : '') : j.ket)}</small></span></li>`; }).join('');
  const n = Object.keys(tunggu).length; $('#jana').disabled = n < 4; $('#jana').textContent = n < 4 ? `Jana dashboard (${n}/4 fail)` : 'Jana dashboard';
}
const mesej = (t, k = '') => { const m = $('#mesej'); m.textContent = t; m.className = 'mesej ' + k; };
async function terima(files) {
  const ralat = [];
  for (const f of files) {
    mesej(`Membaca ${f.name}…`); await new Promise(r => setTimeout(r, 30));
    try {
      if (!/\.xlsx$/i.test(f.name)) throw new Error('hanya fail .xlsx diterima.');
      const h = await readXlsxFile(f), id = kenalFail(h); if (!id) throw new Error('jenis fail tidak dikenali.');
      const d = bacaHelaian(id, h); tunggu[id] = { nama: f.name, d, me: d.me };
    } catch (e) { ralat.push(`${f.name}: ${e.message}`); }
    slot();
  }
  const kurang = JENIS_FAIL.filter(j => !tunggu[j.id]).map(j => j.nama);
  ralat.length ? mesej(ralat.join('\n'), 'ralat') : mesej(kurang.length ? `Masih perlu: ${kurang.join(', ')}.` : 'Semua fail lengkap. Tekan Jana dashboard.', kurang.length ? '' : 'ok');
}
async function janaBaru() {
  try {
    const f = Object.fromEntries(Object.entries(tunggu).map(([k, v]) => [k, v.d])), d = jana(f, G, betul, sejarah);
    await simpan('fail', f); await simpan('sejarah', d.sejarah); F = f; D = d; sejarah = d.sejarah; tunggu = {}; slot(); mesej('');
    U.buka.clear(); U.alamat.clear(); U.kesJenis = ''; U.graf = '*'; pilihan = {};
    if (location.hash === '#dashboard') laluan(); else location.hash = 'dashboard'; toast(`Dashboard ME${D.me}/${D.tahun} dijana`);
  } catch (e) { console.error(e); mesej('Tidak dapat menjana: ' + e.message, 'ralat'); }
}
function semakan() {
  const tak = D.kes.filter(k => k.alamat && (!k.mukim || k.dibetulkan)), u = [...new Map(tak.map(k => [normal(k.alamat).trim(), k])).entries()], belum = D.kes.filter(k => !k.mukim).length;
  $('#semak').innerHTML = `<div class="kad"><h2>Semakan data ME${D.me}/${D.tahun}</h2>${D.semak.length ? `<ul class="semaklist">${D.semak.map(x => `<li class="${x.tahap}">${esc(x.teks)}</li>`).join('')}</ul>` : '<p>Tiada percanggahan ditemui.</p>'}</div>
  <details class="kad"><summary><b>Mukim belum dikenal pasti: ${belum} kes</b></summary><p class="kecil">Pilih mukim yang betul. Pembetulan diingati pada peranti ini untuk alamat yang sama.</p><table>${u.map(([a, k]) => `<tr><td>${KAT[k.id].sulit ? 'Alamat disembunyikan' : esc(k.alamat)}<br><span class="kecil">${KAT[k.id].sulit ? '' : esc(KAT[k.id].nama)}</span></td><td><select data-betul="${esc(a)}" aria-label="Mukim"><option value="">Pilih mukim</option>${[...MUKIM, 'LUAR'].map(m => `<option value="${m}" ${k.mukim === m ? 'selected' : ''}>${m === 'LUAR' ? 'Luar daerah' : tajuk(m)}</option>`).join('')}</select></td></tr>`).join('')}</table></details>`;
}

// ---------- Acara ----------
let pemasang = null;
function ikat() {
  document.addEventListener('click', async e => {
    const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
    if (d.ke) location.hash = d.ke;
    else if (d.mod) { U.mod = d.mod; dashboard(); }
    else if (d.mukim != null) { pilihan.mukim = d.mukim; if (location.hash === '#peta') lukisPeta(true); else { if (peta) setTimeout(() => lukisPeta(true), 60); location.hash = 'peta'; } }
    else if (d.graf) { U.graf = d.graf; graf(); scrollTo(0, 0); }
    else if (d.buka) { U.buka.has(d.buka) ? U.buka.delete(d.buka) : U.buka.add(d.buka); const y = scrollY; lukisKes(); scrollTo(0, y); }
    else if (d.alamat) { U.alamat.add(d.alamat); const y = scrollY; lukisKes(); scrollTo(0, y); }
    else if (d.wa) { U.waPenuh = d.wa === '1'; kongsi(); }
    else if (b.id === 'salin') salin();
    else if (b.id === 'kongsi') navigator.share({ text: ringkasanWA(D, U.waPenuh) }).catch(() => {});
    else if (b.id === 'jana') janaBaru();
    else if (b.id === 'pasang' && pemasang) { pemasang.prompt(); await pemasang.userChoice; pemasang = null; b.hidden = true; }
    else if (b.id === 'padam' && confirm('Padam semua data dalam peranti ini, termasuk sejarah ILI/AGE/URTI dan pembetulan mukim?')) { await padamSemua(); location.hash = ''; location.reload(); }
  });
  document.addEventListener('change', async e => {
    const t = e.target;
    if (t.id === 'surv') { U.surv = t.checked; dashboard(); }
    else if (t.id === 'g-sakit') { U.graf = t.value; graf(); }
    else if (t.id === 'k-sakit') { U.kesJenis = t.value; lukisKes(); }
    else if (t.id === 'p-sakit') { pilihan.sakit = t.value; lukisPeta(); } else if (t.id === 'p-masa') { pilihan.masa = t.value; lukisPeta(); }
    else if (t.id === 'p-mukim') { pilihan.mukim = t.value; lukisPeta(true); } else if (t.id === 'p-sat') { peta.satelit(t.checked); lukisPeta(); }
    else if (t.id === 'fail') { const f = [...t.files]; t.value = ''; terima(f); }
    else if (t.dataset.betul) { t.value ? betul[t.dataset.betul] = t.value : delete betul[t.dataset.betul]; await simpan('betul', betul); D = jana(F, G, betul, sejarah); toast('Mukim dikemas kini'); }
  });
  const s = $('#seret'); ['dragover', 'dragleave', 'drop'].forEach(n => s.addEventListener(n, e => { e.preventDefault(); s.classList.toggle('atas2', n === 'dragover'); if (n === 'drop') terima([...e.dataTransfer.files]); }));
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); pemasang = e; $('#pasang').hidden = false; });
  addEventListener('appinstalled', () => { $('#pasang').hidden = true; });
}
function toast(t, b) { const el = $('#toast'); el.textContent = t; if (b) { const x = document.createElement('button'); x.textContent = b.t; x.onclick = b.f; el.append(x); } el.hidden = false; clearTimeout(toast.p); if (!b) toast.p = setTimeout(() => el.hidden = true, 2600); }
function sw() {
  if (!('serviceWorker' in navigator)) return; const lama = navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(r => r.addEventListener('updatefound', () => { const n = r.installing; n?.addEventListener('statechange', () => { if (n.state === 'installed' && navigator.serviceWorker.controller) toast('Versi baharu tersedia', { t: 'Muat semula', f: () => n.postMessage('skipWaiting') }); }); })).catch(e => console.warn(e));
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (lama) location.reload(); });
}
mula().catch(e => { console.error(e); mesej('Ralat memulakan aplikasi: ' + e.message, 'ralat'); $('#t-data').hidden = false; });
