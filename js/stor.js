// Simpanan dalam peranti (IndexedDB). Tiada data dihantar keluar.
const DB = 'situasi-pbj-segamat', ST = 'kv';
let dbJanji;
function buka() {
  dbJanji ??= new Promise((ok, gagal) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(ST);
    r.onsuccess = () => ok(r.result);
    r.onerror = () => gagal(r.error);
  });
  return dbJanji;
}
async function tx(mod, fn) {
  const db = await buka();
  return new Promise((ok, gagal) => {
    const t = db.transaction(ST, mod), s = t.objectStore(ST);
    const r = fn(s);
    t.oncomplete = () => ok(r && 'result' in r ? r.result : undefined);
    t.onerror = () => gagal(t.error);
  });
}
export const ambil = k => tx('readonly', s => s.get(k));
export const simpan = (k, v) => tx('readwrite', s => s.put(v, k));
export const padamSemua = () => tx('readwrite', s => s.clear());
