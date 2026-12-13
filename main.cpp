#include <iostream>
#include <fstream>
#include <string>
using namespace std;
/*
Cara kerja:
Mengecek dataset, baris demi baris, indeks demi indeks untuk menemukan string target (baik sebagai substring maupun string utuh).
- Indeks awal (i): Selalu bergeser maju (+1) setelah setiap pengecekan fcocok selesai
(baik ketemu maupun tidak) agar seluruh kombinasi substring diperiksa tanpa terlewat. increment dilakukan pada fhitung
- Indeks pencocokan (j): Terus bertambah (+1) selama karakter cocok, dan kembali ke 0
saat seluruh karakter string target ditemukan atau terjadi ketidakcocokan.
*/
/* dipisah menjadi 2 fungsi agar alur gampang dicerna :)*/

int cocok(const string &T, const string &P, int i, int j) {
    /*j = banyaknya char yg cocok/ indeks char yg lagi dibandingin, i = indeks start perbandingan charnya
      T = baris dataset yg lagi diakses, P = string/kumpulan char yg dicari */
    if (j == (int)P.size()) { //kalo banyak char yg udah cocok = banyak indeks P (ygdicari)
        return 1; //ketemu, return 1
    }
    if (T[i + j] != P[j]) { //kalo char indeks yg lagi dibandingin di dataset (T[i+j]) !=
        return 0;           //char yg lagi dibandingin dari inputan user return 0
    }
    return cocok(T, P, i, j + 1); //j+1 kalo char udah ada yg cocok trus digeser buat ngebandingin char selanjutnya
                                  //di dataset + string yg dicari
}

int hitung(const string &T, const string &P, int i, int total) {
    if (i + (int)P.size() > (int)T.size()) { //kalo size i+p.size udah melebihi size daatset maka return total (base case)
        return total;
    }
    int ketemu = cocok(T, P, i, 0); //pemanggilan fungsi cocok guna buat nampung nilai misal ketemu/tidak
    return hitung(T, P, i + 1, total + ketemu);
    //pemanggilan fungsi hitung berguna agar menghitung total ketemu string di datasetnya berapa, sekaligus
    //menambah start indeks perbandingannya satu per satu agar seluruh substring berurutan diperiksa tanpa terlewat
}
int main() {
    string P, baris;
    int total = 0;
    ifstream fhandler;
    cout << "Cari: ";
    cin >> P;
    fhandler.open("facebook_combined.txt");
    if (!fhandler.is_open()) {
        cout << "File gagal dibuka" << endl;
        return 1;
    }
    while (getline(fhandler, baris)) {
        total = total + hitung(baris, P, 0, 0);
    }
    cout << "Ketemu: " << total << " kali" << endl;
    return 0;
}
