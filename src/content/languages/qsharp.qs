/// Grover's search: finds 11 among the four numbers of
/// two bits, and asks only once.
operation Main() : Result[] {
    use qubits = Qubit[2];
    ApplyToEach(H, qubits);      // all four at once

    CZ(qubits[0], qubits[1]);    // the question: marks 11

    within {                     // makes what is marked larger
        ApplyToEachA(H, qubits);
        ApplyToEachA(X, qubits);
    } apply {
        CZ(qubits[0], qubits[1]);
    }
    MResetEachZ(qubits)
}
