#include <stdio.h>

int main(void) {
    const char *text = "abracadabra";
    int counts[256] = {0};

    for (const char *c = text; *c; c++)
        counts[(unsigned char)*c]++;

    for (int c = 'a'; c <= 'z'; c++)
        if (counts[c] > 0)
            printf("%c %.*s\n", c, counts[c], "##########");
}
