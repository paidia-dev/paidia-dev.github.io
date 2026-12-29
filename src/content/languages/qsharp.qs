/// Quantum teleportation: a qubit's
/// state moves to another qubit
import Std.Math.PI;

operation Main() : Result {
    use (message, here, there) = (Qubit(), Qubit(), Qubit());
    Ry(PI() / 3.0, message);   // the state to send: 25 % One

    H(here);                   // an entangled pair
    CNOT(here, there);

    CNOT(message, here);       // measure the message with one half
    H(message);
    let (x, z) = (MResetZ(here), MResetZ(message));

    if x == One { X(there); }  // two bits correct the other half
    if z == One { Z(there); }
    return MResetZ(there);     // 25 % One again
}
