#include <string>
using namespace std;

int NaiveStringMatchingIter(string &T, string &P) {
    int n = T.length();
    int m = P.length();
    int total = 0;

    
    for (int i = 0; i + m <= n; i++) {
        int j = 0;
        while (j < m && T[i + j] == P[j]) {
            j = j + 1;
        }
        if (j == m) {
            total = total + 1;
        }
    }
    return total;
}
