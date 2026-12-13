# UI web: rekursif vs iteratif

Halaman web (bisa dibuka di HP dan laptop) untuk membandingkan
versi rekursif (`hitung()` + `cocok()` di `main.cpp`) dan versi iteratif
(`NaiveStringMatchingIter()` di `iteratif.cpp`).

Kode algoritmanya **tidak diubah**. `bridge.cpp` meng-`#include` kedua file itu
apa adanya, lalu dikompilasi ke WebAssembly (`nsm.js`), jadi yang jalan di
browser adalah fungsi C++ aslinya.

## Menjalankan di komputer

Dari folder utama repo (bukan dari folder `web`):

```bash
python -m http.server 8000
```

Lalu buka `http://localhost:8000/web/` di browser. Untuk membuka dari HP di
Wi-Fi yang sama, ganti `localhost` dengan IP laptop.

Halaman tidak bisa dibuka dengan klik dua kali (`file://`), karena browser
memblokir Web Worker dan `fetch` di mode itu.

## Mengompilasi ulang

Hanya perlu kalau `main.cpp` atau `iteratif.cpp` berubah. Butuh
[Emscripten](https://emscripten.org/docs/getting_started/downloads.html):

```bash
./web/build.sh
```

## Isi folder

| File | Fungsi |
| --- | --- |
| `index.html` | Tampilan (React + recharts + NumberFlow dari CDN) |
| `worker.js` | Menjalankan WebAssembly di thread terpisah |
| `bridge.cpp` | Penghubung: `#include` kode asli + pengukur waktu |
| `nsm.js` | Hasil kompilasi `bridge.cpp` |
| `build.sh` | Perintah kompilasi |
