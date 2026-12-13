// Menjalankan WebAssembly (nsm.js) di thread terpisah supaya UI tetap
// responsif di HP selama pengukuran berlangsung.
importScripts('nsm.js');

let M = null;
let teksTerakhir = null;

async function siapkan() {
  M = await createNSM();
  if (teksTerakhir !== null) muat(teksTerakhir);
}

function muat(teks) {
  teksTerakhir = teks;
  return M.ccall('muat', 'number', ['string'], [teks]);
}

function jalankan(mode, pola, nBaris, minMs) {
  const total = M.ccall('jalankan', 'number',
    ['number', 'string', 'number', 'number'], [mode, pola, nBaris, minMs]);
  if (total < 0) return { terlaluDalam: true };
  return {
    total,
    ms: M.ccall('waktuTerakhir', 'number', [], []),
    ulang: M.ccall('ulangTerakhir', 'number', [], []),
  };
}

const siap = siapkan();

onmessage = async (e) => {
  const { id, tipe } = e.data;
  try {
    await siap;
    if (tipe === 'muat') {
      postMessage({ id, ok: true, baris: muat(e.data.teks) });
    } else if (tipe === 'jalankan') {
      const { mode, pola, nBaris, minMs } = e.data;
      postMessage({ id, ok: true, ...jalankan(mode, pola, nBaris, minMs) });
    }
  } catch (err) {
    // Stack overflow atau error lain: modul dibuat ulang supaya tetap bisa dipakai.
    postMessage({ id, ok: false, pesan: String(err && err.message || err) });
    await siapkan();
  }
};
