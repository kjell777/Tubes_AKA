#include <iostream>
#include <fstream>
#include <string>
using namespace std;

int NaiveStringMatching(string &T, string &P, int i, int j) {
    int n = T.length();
    int m = P.length();

    if (i + m > n) {
        return 0;
    }
    if (j == m) {
        return 1 + NaiveStringMatching(T, P, i + 1, 0);
    }
    if (T[i + j] != P[j]) {
        return NaiveStringMatching(T, P, i + 1, 0);
    }
    return NaiveStringMatching(T, P, i, j + 1);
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
        total = total + NaiveStringMatching(baris, P, 0, 0);
    }
    cout << "Ketemu: " << total << " kali" << endl;
    return 0;
}
