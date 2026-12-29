// The bits of a float (IEEE 754)
#include <stdio.h>

union number {
  float value;
  struct { // the same 32 bits
    unsigned fraction : 23, exponent : 8, sign : 1;
  } bits;
};

void show(float value) {
  union number x = {value};
  printf("%g is stored as %.17g\n", value, value);
  printf("\033[31m%b \033[33m%08b \033[36m%023b\033[m\n",
         x.bits.sign, x.bits.exponent, x.bits.fraction);
}

int main(void) {
  show(0.5);
  show(-1);
  show(100);
  show(0.1);

  float sum = 0;
  for (int i = 0; i < 10; i++)
    sum += 0.1f;
  printf("0.1 added ten times: %.8f\n", sum);
}
