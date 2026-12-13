#!/usr/bin/env bash
# Mengompilasi main.cpp + iteratif.cpp (lewat bridge.cpp) ke WebAssembly.
# Butuh Emscripten (em++): https://emscripten.org/docs/getting_started/downloads.html
#
# -O0 dipakai supaya sama dengan build Debug di Code::Blocks: kompiler tidak
# mengubah rekursi menjadi loop, jadi perbandingan rekursif vs iteratif adil.
set -euo pipefail
cd "$(dirname "$0")"

em++ bridge.cpp -O0 \
  -sMODULARIZE=1 -sEXPORT_NAME=createNSM \
  -sENVIRONMENT=worker \
  -sSINGLE_FILE=1 \
  -sALLOW_MEMORY_GROWTH=1 \
  -sSTACK_SIZE=16MB \
  -sEXPORTED_FUNCTIONS=_muat,_jalankan,_waktuTerakhir,_ulangTerakhir,_kedalamanTerburuk,_malloc,_free \
  -sEXPORTED_RUNTIME_METHODS=ccall,stringToNewUTF8 \
  -o nsm.js

echo "Selesai: web/nsm.js"
