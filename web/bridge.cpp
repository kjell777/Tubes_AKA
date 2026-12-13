// Penghubung antara UI web dan kode algoritma.
//
// File ini TIDAK mengubah main.cpp maupun iteratif.cpp. Keduanya di-#include
// apa adanya, jadi yang dijalankan di browser adalah fungsi asli:
//   - hitung(T, P, 0, 0)                -> rekursif  (main.cpp, memakai cocok())
//   - NaiveStringMatchingIter(T, P)     -> iteratif  (iteratif.cpp)
//
// main() milik main.cpp diganti nama sementara lewat #define supaya tidak
// bentrok; isinya tidak dipanggil oleh UI.
//
// Build: lihat web/build.sh

#define main main_asli_tidak_dipakai
#include "../main.cpp"
#undef main
#include "../iteratif.cpp"

#include <chrono>
#include <vector>
#include <emscripten/emscripten.h>

static vector<string> semuaBaris;
static double waktuRataMs = 0;
static int jumlahUlang = 0;

// Batas kedalaman rekursi. Untuk satu baris sepanjang n dan pola sepanjang m,
// hitung() memanggil dirinya sekali per posisi i (n - m + 2 panggilan) dan di
// ujungnya cocok() menumpuk paling banyak m + 1 panggilan lagi, jadi totalnya
// paling banyak n + 3 panggilan bertumpuk.
// Browser (terutama di HP) punya stack terbatas: di Chrome/Node crash sekitar
// 15.000 panggilan, jadi diberi jarak aman. Baris yang melebihi batas ini
// ditolak untuk mode rekursif alih-alih membuat halaman crash.
static const long long BATAS_KEDALAMAN = 4000;

extern "C" {

// Memecah isi file menjadi baris, sama seperti getline() di main.cpp:
// dipisah per '\n', baris terakhir tanpa '\n' tetap dihitung.
EMSCRIPTEN_KEEPALIVE
int muat(const char* teks) {
    semuaBaris.clear();
    string baris;
    for (const char* c = teks; *c; c++) {
        if (*c == '\n') {
            semuaBaris.push_back(baris);
            baris.clear();
        } else {
            baris += *c;
        }
    }
    if (!baris.empty()) semuaBaris.push_back(baris);
    return (int)semuaBaris.size();
}

// Kedalaman rekursi terburuk untuk pola sepanjang m pada nBaris pertama.
EMSCRIPTEN_KEEPALIVE
double kedalamanTerburuk(int m, int nBaris) {
    long long terburuk = 0;
    for (int k = 0; k < nBaris && k < (int)semuaBaris.size(); k++) {
        long long n = semuaBaris[k].length();
        long long d = (n >= m) ? (n - m + 2) + (m + 1) : 1;
        if (d > terburuk) terburuk = d;
    }
    return (double)terburuk;
}

// mode 0 = rekursif, 1 = iteratif.
// Menjalankan algoritma pada nBaris pertama dan mengembalikan total kemunculan.
// Karena jam browser kasar (bisa 0,1-1 ms), proses diulang sampai minimal
// ~minMs milidetik lalu dirata-rata. Hasil per putaran selalu sama.
// Mengembalikan -1 jika rekursi akan terlalu dalam.
EMSCRIPTEN_KEEPALIVE
double jalankan(int mode, const char* pola, int nBaris, double minMs) {
    string P = pola;
    if (nBaris > (int)semuaBaris.size()) nBaris = (int)semuaBaris.size();
    if (mode == 0 && kedalamanTerburuk((int)P.length(), nBaris) > BATAS_KEDALAMAN) {
        return -1;
    }

    using jam = std::chrono::steady_clock;
    long long total = 0;
    int ulang = 0;
    auto mulai = jam::now();
    double lewat = 0;
    do {
        total = 0;
        for (int k = 0; k < nBaris; k++) {
            if (mode == 0) total = total + hitung(semuaBaris[k], P, 0, 0);
            else           total = total + NaiveStringMatchingIter(semuaBaris[k], P);
        }
        ulang++;
        lewat = std::chrono::duration<double, std::milli>(jam::now() - mulai).count();
    } while (lewat < minMs && ulang < 2000);

    waktuRataMs = lewat / ulang;
    jumlahUlang = ulang;
    return (double)total;
}

EMSCRIPTEN_KEEPALIVE double waktuTerakhir() { return waktuRataMs; }
EMSCRIPTEN_KEEPALIVE int ulangTerakhir() { return jumlahUlang; }

}
