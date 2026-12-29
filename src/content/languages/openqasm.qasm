OPENQASM 3;
include "stdgates.inc";

// Bernstein-Vazirani algorithm: a single query to an oracle finds
// all bits of its secret. Classically it takes one query per bit.
const bit[4] secret = "1011";
output bit[4] found;

qubit[4] q;
qubit answer;
x answer;
h answer;                   // the oracle's answer becomes a phase
h q;                        // all 16 inputs at once

for int i in [0:3] {        // the oracle: parity of q & secret
  if (secret[i]) cx q[i], answer;
}

h q;                        // interference leaves only the secret
found = measure q;
