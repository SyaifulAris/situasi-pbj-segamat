// Situasi PBJ Segamat — membaca 4 fail mingguan CDC dan menyatukannya.
// Semua pemprosesan berlaku dalam peranti. Nama, No. K/P dan No. telefon TIDAK disalin daripada fail.
const HARI = 86400000;
const BULAN = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'];

// ---------- Minggu epidemiologi (Ahad–Sabtu; ME1 mengandungi 4 Januari) ----------
export function mulaME1(th) { const j = Date.UTC(th, 0, 4); return j - new Date(j).getUTCDay() * HARI; }
export function mingguEpid(t) {
  let th = new Date(t).getUTCFullYear();
  if (t >= mulaME1(th + 1)) th += 1; else if (t < mulaME1(th)) th -= 1;
  return { tahun: th, me: Math.floor((t - mulaME1(th)) / (7 * HARI)) + 1 };
}
export function bilMinggu(th) { return Math.round((mulaME1(th + 1) - mulaME1(th)) / (7 * HARI)); }
export function fmtTarikh(t) { const d = new Date(t); return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`; }
export function julatME(th, me) {
  const a = new Date(mulaME1(th) + (me - 1) * 7 * HARI), b = new Date(+a + 6 * HARI);
  const h = a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}` : `${a.getUTCDate()} ${BULAN[a.getUTCMonth()]}`;
  return `${h}–${fmtTarikh(+b)}`;
}

// ---------- Senarai penyakit ----------
// p: padanan label (Epid 203 atau linelisting); pil: tajuk helaian linelisting jika label kosong
export const PENYAKIT = [
  ['hiv', 'HIV', /^HIV/, 1], ['aids', 'AIDS', /^AIDS/, 1],
  ['denggi', 'Denggi', /DENGUE|DENGGI|^DF$/], ['hfmd', 'HFMD', /HFMD|HAND.*FOOT/],
  ['lepto', 'Leptospirosis', /LEPTO/], ['tb', 'Tuberkulosis (TB)', /TUBERC|PTB|^TB|RESISTANT TB/],
  ['covid', 'COVID-19', /COVID/], ['hepa', 'Hepatitis A', /HEPATITIS A\b/], ['hepb', 'Hepatitis B', /HEPATITIS B\b/], ['hepc', 'Hepatitis C', /HEPATITIS C\b/], ['hepl', 'Hepatitis lain', /OTHER HEP|HEPATITIS E|HEPATITIS D/],
  ['gono', 'Gonorea', /GONO/, 1], ['sifilis', 'Sifilis', /SYPH|SIFILIS/, 1], ['chancroid', 'Chancroid', /CHANCROID/, 1],
  ['fp', 'Keracunan makanan', /FOOD POIS|KERACUNAN/], ['melio', 'Melioidosis', /MELIO/],
  ['measles', 'Campak (Measles)', /MEASLES|CAMPAK/], ['malaria', 'Malaria', /MALARIA|KNOWLESI|MALAFILA/],
  ['tifoid', 'Tifoid / Paratifoid', /T[YI]PHOID|TIFOID|PARATYPH/], ['disentri', 'Disentri', /DYSENT|DISENTRI/],
  ['kolera', 'Kolera', /CHOLERA|KOLERA/], ['pertusis', 'Pertusis (Batuk kokol)', /PERTUS|WHOOPING/],
  ['difteria', 'Difteria', /DIPHTH|DIFTER/], ['tetanus', 'Tetanus', /TETANUS/], ['kusta', 'Kusta', /LEPROSY|KUSTA/],
  ['tifus', 'Tifus / Scrub typhus', /TYPHUS/], ['chik', 'Chikungunya', /CHIKUNG/], ['filaria', 'Filariasis', /FILARIA/],
  ['afp', 'AFP', /FLACCID|^AFP/], ['polio', 'Polio', /POLIO/], ['rabies', 'Rabies', /RABIES/], ['ebola', 'Ebola', /EBOLA/],
  ['h1n1', 'Influenza A (H1N1)', /INFLUENZA A/], ['plague', 'Plague', /PLAGUE/], ['relaps', 'Relapsing fever', /RELAPS/],
  ['ensefalitis', 'Ensefalitis virus', /ENCEPH/], ['demamkuning', 'Demam kuning', /YELLOW/], ['sari', 'SARI / SARS', /SEVERE ACUTE/], ['brucella', 'Brucellosis', /BRUCEL/],
  ['ili', 'ILI', /INFLUENZA.?LIKE|^ILI/], ['age', 'AGE', /GASTROENT|^AGE/],
  ['mers', 'PUI MERS-CoV', /MERS/], ['urti', 'URTI', /^URTI/],
].map(([id, nama, p, sulit]) => ({ id, nama, p, sulit: !!sulit }));
export const KAT = Object.fromEntries(PENYAKIT.map(p => [p.id, p]));
export const SURVELAN = ['ili', 'age', 'urti'];
export function kenalPenyakit(...teks) {
  for (const t of teks) { const s = S(t).toUpperCase().replace(/^[A-Z]\)\s*/, '').trim(); if (!s) continue; const p = PENYAKIT.find(x => x.p.test(s)); if (p) return p.id; }
  return null;
}

// ---------- Utiliti ----------
const S = v => v == null ? '' : v instanceof Date ? v.toISOString().slice(0, 10) : String(v).replace(/\s+/g, ' ').trim();
const N = v => { if (typeof v === 'number') return v; const m = S(v).replace(/,/g, '').match(/^-?\d+(\.\d+)?$/); return m ? +m[0] : null; };
const isi = r => r.reduce((n, c) => n + (S(c) !== '' ? 1 : 0), 0);
const cariLajur = (h, re) => h.findIndex(c => re.test(S(c).toUpperCase()));
function minggu(v) { const m = S(v).match(/\d{1,2}/); const n = m ? +m[0] : null; return n >= 1 && n <= 53 ? n : null; }
function cariME(baris) {
  for (const r of baris.slice(0, 12)) for (const c of r) { const m = S(c).match(/MINGGU EPID(?:EMIOLOGI)?\s*:?\s*(\d{1,2})/i); if (m) return +m[1]; }
  return null;
}
function keTarikh(v) {
  if (v instanceof Date) return +v;
  if (typeof v === 'number' && v > 30000 && v < 80000) return Date.UTC(1899, 11, 30) + Math.round(v) * HARI;
  const m = S(v).match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})/);
  if (m) { const t = +m[3] < 100 ? 2000 + +m[3] : +m[3]; return Date.UTC(t, +m[2] - 1, +m[1]); }
  const k = S(v).match(/^(\d{4})-(\d{2})-(\d{2})/); return k ? Date.UTC(+k[1], +k[2] - 1, +k[3]) : null;
}
const jantina = v => { const s = S(v).toUpperCase(); return /^(L|M)/.test(s) ? 'L' : /^(P|F)/.test(s) ? 'P' : ''; };
// Buang nombor panjang (telefon / K/P) yang kadang-kadang tertaip dalam ruangan alamat
export const bersihAlamat = v => S(v).replace(/\b\d{4,5}\s\d{8}\b/g, ' ').replace(/\+?\d[\d\-]{6,}\d/g, m => m.replace(/\D/g, '').length >= 8 ? ' ' : m)
  .replace(/\s+([,.])/g, '$1').replace(/([,.])(\s*[,.])+/g, '$1').replace(/,(?=\S)/g, ', ').replace(/\s+/g, ' ').replace(/[\s,.]+$/, '').trim();

// ---------- Lokaliti & mukim ----------
export function normal(a) {
  return (' ' + S(a).toUpperCase() + ' ').replace(/[^A-Z0-9]+/g, ' ')
    .replace(/ (JLN|JL) /g, ' JALAN ').replace(/ (TMN|TAMN) /g, ' TAMAN ').replace(/ (KG|KAMPONG) /g, ' KAMPUNG ').replace(/ BKT /g, ' BUKIT ')
    .replace(/ SG /g, ' SUNGAI ').replace(/ BT /g, ' BATU ').replace(/ (BDR|BAMDAR) /g, ' BANDAR ').replace(/ (LDG|LDNG) /g, ' LADANG ').replace(/ (RELDA|F) (?=REDONG|CH|PEM|PAL|KEM|TEN|MED)/g, ' FELDA ')
    .replace(/ (SERI) /g, ' SRI ').replace(/ SRI KAYA /g, ' SRIKAYA ').replace(/LUBUK/g, 'LUBOK').replace(/PUTERA/g, 'PUTRA').replace(/BESTARI/g, 'BISTARI').replace(/PUTRA(?=\d)/g, 'PUTRA ')
    .replace(/(CHEMPELAK|CEMPLAK)/g, 'CHEMPLAK').replace(/TIMOR|TIMR/g, 'TIMUR').replace(/KLEDANG/g, 'KELEDANG').replace(/PERMANTANG/g, 'PERMATANG').replace(/CHIN ?CHIN|CINCHIN/g, 'CINCIN')
    .replace(/BATU ENAM|BARU ANAM/g, 'BATU ANAM').replace(/BULUH/g, 'BULOH').replace(/BAHRU/g, 'BARU').replace(/AIR PANAS?(?= )/g, 'AIR PANAS').replace(/LAKSMANA/g, 'LAKSAMANA').replace(/SUSOR/g, 'SUSUR').replace(/PEWANA/g, 'PAWANA').replace(/ (MD|MOHD) KALANG/g, ' MOHAMAD KALANG')
    .replace(/(BANDAR|BATU ANAM|LABIS|JEMENTAH)(?=\d)/g, '$1 ').replace(/\s+/g, ' ');
}
const HENTI = /\b(JALAN|LORONG|BATU|SEGAMAT|JOHOR|LABIS|JEMENTAH|CHAAH|BEKOK|BULOH KASAP|GEMAS|BUKIT SIPUT|PAYA PULAI|KAMPUNG|TAMAN|FELDA|BANDAR|PEKAN|NO|DARUL|FASA|\d+)\b/;
export function cariLokaliti(alamat, G) {
  const a = normal(alamat);
  if (a.trim().length < 3) return { mukim: null, lokaliti: '' };
  // "JALAN BULOH KASAP", "JALAN LABIS" dan "JALAN MUAR-JEMENTAH" ialah nama jalan, bukan pekan
  const t = a.replace(/ JALAN (BULOH KASAP|LABIS|JEMENTAH|GEMEREH) /g, ' ');
  let lok = '';
  for (const j of ['FELDA', 'TAMAN', 'BANDAR', 'KAMPUNG', 'LADANG', 'PEKAN', 'DESA']) {
    const i = a.indexOf(` ${j} `); if (i < 0) continue;
    const ekor = a.slice(i + j.length + 2).trim(); const m = ekor.match(HENTI);
    let f = (m ? ekor.slice(0, m.index) : ekor).trim().split(' ').slice(0, 3).join(' ');
    if (!f && /^(BUKIT SIPUT|JEMENTAH|CHAAH|SEGAMAT BARU|SEGAMAT JAYA|BANDAR|LABIS|BATU|BEKOK)/.test(ekor)) f = ekor.split(' ').slice(0, 2).join(' ');
    if (f.length > 1) { lok = `${j} ${f}`; break; }
  }
  if (G.luar.some(x => a.includes(x))) return { mukim: 'LUAR', lokaliti: lok || 'LUAR DAERAH' };
  for (const [k, m] of G.kawasan) if (t.includes(k.endsWith(' ') ? ' ' + k : ' ' + k + ' ')) return { mukim: m, lokaliti: /^(FELDA|BANDAR IOI|BANDAR PUTRA)/.test(k) ? (k === 'BANDAR IOI' ? 'BANDAR PUTRA' : k) : lok && !k.startsWith(lok) ? lok : k };
  const p = a.match(/ (8[4-6]\d{3}) /g) || [];
  for (const x of p) if (G.poskod[x.trim()]) return { mukim: G.poskod[x.trim()], lokaliti: lok };
  if (/ 85000 /.test(a) && / JALAN (MUAR|BULOH KASAP) /.test(a) === false && !lok) return { mukim: 'SG. SEGAMAT', lokaliti: 'BANDAR SEGAMAT' };
  return { mukim: null, lokaliti: lok };
}
export const tajuk = s => S(s).toLowerCase().replace(/(^|[\s(\/.-])([a-z])/g, (_, a, b) => a + b.toUpperCase()).replace(/\b(Felda|Ioi|Uitm|Sg)\b/g, m => ({ Felda: 'FELDA', Ioi: 'IOI', Uitm: 'UiTM', Sg: 'Sg' }[m])).replace(/^Kk /, 'KK ');

// ---------- Kenal pasti jenis fail ----------
export const JENIS_FAIL = [
  { id: 'epid', nama: 'Epid 203', ket: 'Notifikasi mingguan + senarai kes (Epid 203)' },
  { id: 'melio', nama: 'Reten Melioidosis', ket: 'Reten mingguan melioidosis' },
  { id: 'age', nama: 'AGE / URTI / ILI', ket: 'Laporan mingguan klinik kesihatan (AGE-M.E)' },
  { id: 'mers', nama: 'PUI MERS-CoV', ket: 'Linelisting mingguan PUI MERS-CoV' },
];
export function kenalFail(helaian) {
  const nm = helaian.map(h => h.sheet.trim().toUpperCase());
  if (nm.some(n => /^EPID ?203/.test(n))) return 'epid';
  if (nm.includes('AGE') && (nm.includes('ILI') || nm.includes('URTI'))) return 'age';
  const awal = helaian.slice(0, 3).map(h => h.data.slice(0, 6).map(r => r.map(S).join(' ')).join(' ')).join(' ').toUpperCase();
  if (/MERS/.test(awal)) return 'mers';
  if (nm.some(n => /^MELIO/.test(n)) || /MELIOIDOSIS/.test(awal)) return 'melio';
  return null;
}

// ---------- Fail 1: Epid 203 ----------
function bacaEpid(helaian) {
  const h203 = helaian.find(h => /^EPID ?203/i.test(h.sheet.trim())); const d = h203.data;
  const me = cariME(d);
  const kep = d.findIndex(r => /KLASIFIKASI PENYAKIT/i.test(S(r[1])));
  if (kep < 0 || !me) throw new Error('Helaian “Epid 203” tidak mengikut format biasa (tajuk lajur atau minggu epid tiada).');
  const th = d[kep].map(S).join(' ').match(/\((20\d{2})\)/g).map(x => +x.slice(1, 5));
  const tahun = Math.max(...th);
  const j = {}; let jumlah = null, episod = null;
  for (const r of d.slice(kep + 2)) {
    if (/^JUMLAH/i.test(S(r[0]))) { jumlah = { mg: N(r[6]), kum: N(r[8]), mati: N(r[9]), kumLalu: N(r[4]) }; break; }
    const nm = S(r[1]); if (!nm) continue;
    if (/episode/i.test(nm)) { episod = { mg: N(r[6]) || 0, kum: N(r[8]) || 0 }; continue; }
    const id = kenalPenyakit(nm); if (!id) continue;
    const o = j[id] ??= { mg: 0, kum: 0, mgMati: 0, mati: 0, mgLalu: 0, kumLalu: 0, matiLalu: 0 };
    o.mgLalu += N(r[2]) || 0; o.kumLalu += N(r[4]) || 0; o.matiLalu += N(r[5]) || 0;
    o.mg += N(r[6]) || 0; o.mgMati += N(r[7]) || 0; o.kum += N(r[8]) || 0; o.mati += N(r[9]) || 0;
  }
  const kes = []; let senaraiMinggu = null;
  for (const h of helaian) {
    if (h === h203) continue;
    const k = h.data.findIndex((r, i) => i < 12 && r.some(c => /^NAMA( PESAKIT)?$/i.test(S(c))));
    if (k < 0) continue;
    const T = h.data[k], iN = cariLajur(T, /^NAMA/), iME = cariLajur(T, /MINGGU/), iJ = cariLajur(T, /JENIS PENYAKIT|DIAGNOSIS/);
    const badan = h.data.slice(k + 1).filter(r => S(r[iN]) && isi(r) >= 4);
    if (iME < 0) { if (/LAMPIRAN/i.test(h.sheet)) senaraiMinggu = badan.length; continue; }
    const iU = cariLajur(T, /UMUR/), iS = cariLajur(T, /JANTINA/), iA = cariLajur(T, /ALAMAT/), iP = cariLajur(T, /PUNCA|PEMBERITAHU/), iK = cariLajur(T, /KEPUTUSAN/);
    badan.forEach((r, n) => {
      const id = kenalPenyakit(r[iJ], h.sheet); if (!id) return;
      const ekor = r.slice(iME + 1).map(S);
      kes.push({ id, me: minggu(r[iME]), ur: n, jenis: S(r[iJ]).toUpperCase(), umur: S(r[iU]), j: jantina(r[iS]), alamat: bersihAlamat(r[iA]), punca: S(r[iP]),
        hasil: iK >= 0 ? S(r[iK]).slice(0, 60) : '', mati: ekor.some(x => /^MATI/i.test(x)) });
    });
  }
  return { me, tahun, j, jumlah, episod, kes, senaraiMinggu };
}

// ---------- Fail 2: Melioidosis ----------
function bacaMelio(helaian) {
  let me = null, tahun = null; const kes = [];
  for (const h of helaian) {
    const i = h.data.findIndex((r, n) => n < 12 && r.some(c => /^MINGGU EPID/i.test(S(c))) && r.some(c => /^TAHUN/i.test(S(c))));
    if (i >= 0) { const T = h.data[i], r = h.data[i + 1] || []; me ??= minggu(r[cariLajur(T, /^MINGGU EPID/)]); tahun ??= N(r[cariLajur(T, /^TAHUN/)]); }
    const k = h.data.findIndex((r, n) => n < 15 && r.some(c => /^NAMA PESAKIT/i.test(S(c))));
    if (k < 0) continue;
    const T = h.data[k], L = re => cariLajur(T, re);
    const iN = L(/^NAMA/), iT = L(/NOTIFIKASI/), iU = L(/^UMUR/), iJ = L(/JANTINA/), iA = L(/ALAMAT SEMASA/), iK = L(/ALAMAT KEJADIAN/), iO = L(/ONSET/), iD = L(/DIAGNOSIS/), iS = L(/STATUS PESAKIT/), iM = L(/TARIKH MATI/), iF = L(/KEMUDAHAN/), iR = L(/KEPUTUSAN LAB/);
    h.data.slice(k + 1).filter(r => S(r[iN]) && isi(r) >= 4).forEach((r, n) => {
      const t = keTarikh(r[iT]), w = t ? mingguEpid(t) : null;
      kes.push({ id: 'melio', me: w?.me ?? null, th: w?.tahun ?? null, tkh: t, ur: n, jenis: 'MELIOIDOSIS', umur: S(r[iU]), j: jantina(r[iJ]), alamat: bersihAlamat(r[iA]), alamat2: bersihAlamat(r[iK]), punca: S(r[iF]), onset: keTarikh(r[iO]), diag: keTarikh(r[iD]),
        hasil: S(r[iR]).slice(0, 60), mati: /MATI/i.test(S(r[iS]) + ' ' + S(r[iS + 1])) || !!keTarikh(r[iM]) });
    });
  }
  if (!me || !tahun) throw new Error('Minggu epid atau tahun tidak dijumpai dalam reten melioidosis.');
  return { me, tahun, kes };
}

// ---------- Fail 3: AGE / URTI / ILI ----------
function bacaAGE(helaian) {
  const o = { me: null };
  for (const h of helaian) {
    const id = h.sheet.trim().toLowerCase(); if (!SURVELAN.includes(id)) continue;
    const kk = [];
    for (const r of h.data) {
      const i = r.findIndex(c => /^KK /i.test(S(c))); if (i < 0) continue;
      const a = r.slice(i + 1).map(N).filter(v => v != null);
      kk.push({ kk: S(r[i]).toUpperCase().replace(/AIR PANAS?$/, 'AIR PANAS'), mg: a[0] || 0, kum: a[1] || 0 });
    }
    o[id] = { me: cariME(h.data), kk, mg: kk.reduce((s, x) => s + x.mg, 0), kum: kk.reduce((s, x) => s + x.kum, 0) };
    o.me ??= o[id].me;
  }
  if (!o.age?.kk.length) throw new Error('Tiada baris klinik kesihatan dijumpai dalam helaian AGE.');
  return o;
}

// ---------- Fail 4: PUI MERS-CoV ----------
function bacaMERS(helaian) {
  const kes = [];
  for (const h of helaian) {
    const k = h.data.findIndex((r, n) => n < 12 && r.some(c => /^NAMA/i.test(S(c)))); if (k < 0) continue;
    const T = h.data[k], L = re => cariLajur(T, re); const iN = L(/^NAMA/), iT = L(/NOTIFIKASI/), iA = L(/ALAMAT/), iJ = L(/JANTINA/), iH = L(/HOSPITAL/), iS = L(/STATUS/), iR = L(/KEPUTUSAN/);
    h.data.slice(k + 1).filter(r => S(r[iN]) && isi(r) >= 4).forEach((r, n) => {
      const t = keTarikh(r[iT]), w = t ? mingguEpid(t) : null, hm = h.sheet.match(/\d+/);
      kes.push({ id: 'mers', me: w?.me ?? (hm ? +hm[0] : null), th: w?.tahun ?? null, tkh: t, ur: n, helaian: h.sheet.trim().toUpperCase(), jenis: 'PUI MERS-COV', umur: '', j: jantina(r[iJ]), alamat: bersihAlamat(r[iA]), punca: S(r[iH]), hasil: S(r[iR]).slice(0, 60), mati: /MATI/i.test(S(r[iS])) });
    });
  }
  return { kes };
}
const PEMBACA = { epid: bacaEpid, melio: bacaMelio, age: bacaAGE, mers: bacaMERS };
export function bacaHelaian(jenis, helaian) { return PEMBACA[jenis](helaian); }

// ---------- Satukan 4 fail ----------
export function jana(f, G, betul = {}, sejarah = []) {
  const { epid, melio, age, mers } = f; const { me, tahun } = epid;
  const semak = []; const tambah = (tahap, teks) => semak.push({ tahap, teks });
  if (melio.me !== me || melio.tahun !== tahun) tambah('awas', `Reten Melioidosis ialah ME${melio.me}/${melio.tahun}, tetapi Epid 203 ialah ME${me}/${tahun}.`);
  for (const s of SURVELAN) if (age[s]?.me && age[s].me !== me) tambah('awas', `Helaian ${s.toUpperCase()} ialah ME${age[s].me}, tetapi Epid 203 ialah ME${me}.`);

  const mersKini = mers.kes.filter(k => k.th === tahun || k.th == null), mersLama = mers.kes.filter(k => k.th != null && k.th !== tahun);
  if (mersLama.length) tambah('awas', `Fail PUI MERS-CoV mengandungi ${mersLama.length} rekod bertarikh ${[...new Set(mersLama.map(k => k.th))].join(', ')} (helaian ${mersLama.map(k => k.helaian).join(', ')}). Rekod ini tidak dikira sebagai kes ${tahun}.`);
  const kes = [...epid.kes.filter(k => k.id !== 'melio').map(k => ({ ...k, th: tahun })), ...melio.kes.filter(k => k.th == null || k.th === tahun), ...mersKini];
  kes.forEach(k => {
    const l = cariLokaliti(k.alamat, G); const b = betul[normal(k.alamat).trim()];
    k.mukim = b || l.mukim; k.lokaliti = l.lokaliti; k.dibetulkan = !!b;
  });

  const p = {}; const kira = {}, matiK = {};
  kes.forEach(k => { kira[k.id] = (kira[k.id] || 0) + 1; if (k.mati) matiK[k.id] = (matiK[k.id] || 0) + 1; });
  for (const [id, v] of Object.entries(epid.j)) p[id] = { id, ...v, sumber: '203' };
  for (const s of SURVELAN) if (age[s]) {
    if (p[s]) { if (p[s].kum !== age[s].kum || p[s].mg !== age[s].mg) tambah('awas', `${s.toUpperCase()}: Epid 203 melaporkan ${p[s].mg} (kumulatif ${p[s].kum}), laporan klinik ${age[s].mg} (kumulatif ${age[s].kum}).`); }
    else p[s] = { id: s, mg: age[s].mg, kum: age[s].kum, mati: 0, mgMati: 0, mgLalu: null, kumLalu: null, sumber: 'kk' };
  }
  p.mers = { id: 'mers', mg: mersKini.filter(k => k.me === me).length, kum: mersKini.length, mati: matiK.mers || 0, mgMati: 0, mgLalu: null, kumLalu: null, sumber: 'll' };

  for (const [id, v] of Object.entries(p)) {
    if (SURVELAN.includes(id) || id === 'mers') continue; const n = kira[id] || 0;
    if (n !== v.kum) tambah('info', `${KAT[id].nama}: Epid 203 kumulatif ${v.kum}, linelisting ${n} kes (beza ${Math.abs(n - v.kum)}).`);
  }
  if ((matiK.melio || 0) !== (p.melio?.mati || 0)) tambah('info', `Kematian melioidosis: Epid 203 ${p.melio?.mati || 0}, reten melioidosis ${matiK.melio || 0}.`);
  const mm = {}; epid.kes.filter(k => k.id === 'melio').forEach(k => mm[k.me] = (mm[k.me] || 0) + 1);
  const mt = {}; melio.kes.filter(k => k.th === tahun).forEach(k => mt[k.me] = (mt[k.me] || 0) + 1);
  const kurang = Object.keys(mt).filter(w => mt[w] > (mm[w] || 0));
  if (kurang.length) tambah('info', `Melioidosis: kes ${kurang.map(w => 'ME' + w).join(', ')} ada dalam reten melioidosis tetapi tiada dalam linelisting Epid 203.`);
  const tanpa = kes.filter(k => !k.me); if (tanpa.length) tambah('info', `${tanpa.length} kes tanpa minggu epid (${[...new Set(tanpa.map(k => KAT[k.id].nama))].join(', ')}); tidak dipaparkan dalam graf mingguan.`);
  const depan = kes.filter(k => k.me > me); if (depan.length) tambah('awas', `${depan.length} kes mempunyai minggu epid selepas ME${me}.`);

  // Sejarah agregat ILI/AGE/URTI (fail ini hanya ada minggu semasa, jadi graf dibina daripada setiap kemas kini)
  const rekod = { tahun, me, ...Object.fromEntries(SURVELAN.filter(s => age[s]).map(s => [s, { mg: age[s].mg, kum: age[s].kum }])) };
  const sj = [...sejarah.filter(x => !(x.tahun === tahun && x.me === me)), rekod].sort((a, b) => a.tahun - b.tahun || a.me - b.me).slice(-160);
  return { me, tahun, p, kes, kk: Object.fromEntries(SURVELAN.filter(s => age[s]).map(s => [s, age[s].kk])), semak, episod: epid.episod, jumlah: epid.jumlah, sejarah: sj, mersLama: mersLama.length, dijana: Date.now() };
}

export function mingguan(D, id, tapis = () => true) {
  const a = Array(D.me).fill(0);
  D.kes.forEach(k => { if ((id === '*' || k.id === id) && k.me >= 1 && k.me <= D.me && tapis(k)) a[k.me - 1]++; });
  return a;
}
export function kedudukan(D, mod = 'kum', survelan = true) {
  return Object.values(D.p).filter(x => x.id !== 'urti' && x.id !== 'mers' && (survelan || !SURVELAN.includes(x.id)) && x[mod] > 0)
    .sort((a, b) => b[mod] - a[mod] || b.kum - a.kum);
}
export function perubahan(kini, lalu) {
  if (lalu == null) return null; if (!lalu) return kini ? { t: 'baharu', a: '▲', n: 1 } : { t: 'sama', a: '=', n: 0 };
  const b = Math.round((kini - lalu) / lalu * 100); return b === 0 ? { t: 'sama', a: '=', n: 0 } : { t: `${Math.abs(b)}%`, a: b > 0 ? '▲' : '▼', n: b };
}
const f0 = n => Number(n || 0).toLocaleString('en-US');

export function ringkasanWA(D, penuh = true) {
  const o = [], me = `ME${D.me}/${D.tahun}`;
  const pr = (k, l) => { const c = perubahan(k, l); return !c || c.t === 'sama' ? '' : ` ${c.a}${c.t}`; };
  o.push('*SITUASI PENYAKIT BERJANGKIT*', '*PKD SEGAMAT*', `${me} (${julatME(D.tahun, D.me)})`, '');
  o.push(`*10 PENYAKIT TERTINGGI (kumulatif ${D.tahun})*`);
  kedudukan(D, 'kum').slice(0, 10).forEach((x, i) => o.push(`${i + 1}. ${KAT[x.id].nama}: *${f0(x.kum)}* (minggu ini ${f0(x.mg)}; ${D.tahun - 1}: ${f0(x.kumLalu)}${pr(x.kum, x.kumLalu)})`));
  const mg = kedudukan(D, 'mg', false);
  o.push('', `*NOTIFIKASI MINGGU INI: ${mg.reduce((s, x) => s + x.mg, 0)} KES*`, '_(tidak termasuk ILI dan AGE)_');
  mg.forEach(x => o.push(`• ${KAT[x.id].nama}: ${x.mg}${x.mgMati ? ` (kematian ${x.mgMati})` : ''}`)); if (!mg.length) o.push('• Tiada kes');
  o.push('', '*SURVELAN KLINIK KESIHATAN*');
  for (const s of ['age', 'ili', 'urti']) if (D.kk[s]) { const t = [...D.kk[s]].sort((a, b) => b.mg - a.mg)[0]; o.push(`• ${KAT[s].nama}: ${f0(D.p[s].mg)} minggu ini, kumulatif ${f0(D.p[s].kum)}${penuh && t?.mg ? `; tertinggi ${tajuk(t.kk)} (${t.mg})` : ''}`); }
  o.push(`• PUI MERS-CoV: ${D.p.mers.mg} minggu ini, kumulatif ${D.p.mers.kum}`);
  if (penuh) {
    const m = {}; D.kes.filter(k => k.me === D.me).forEach(k => { const n = k.mukim === 'LUAR' ? 'Luar daerah' : k.mukim ? 'Mukim ' + tajuk(k.mukim) : 'Belum dikenal pasti'; m[n] = (m[n] || 0) + 1; });
    const s = Object.entries(m).sort((a, b) => b[1] - a[1]);
    if (s.length) { o.push('', '*KES MINGGU INI MENGIKUT MUKIM*', '_(linelisting; anggaran daripada alamat)_'); s.forEach(([n, v]) => o.push(`• ${n}: ${v}`)); }
    const mt = Object.values(D.p).filter(x => x.mati > 0).sort((a, b) => b.mati - a.mati);
    if (mt.length) { o.push('', `*KEMATIAN KUMULATIF ${D.tahun}: ${mt.reduce((q, x) => q + x.mati, 0)}*`); mt.forEach(x => o.push(`• ${KAT[x.id].nama}: ${x.mati}`)); }
  }
  o.push('', `Sumber: Epid 203, reten melioidosis, AGE/URTI/ILI dan PUI MERS-CoV, ${me}`, 'Unit CDC, PKD Segamat');
  return o.join('\n');
}
