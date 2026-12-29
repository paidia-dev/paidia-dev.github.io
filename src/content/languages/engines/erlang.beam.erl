%% RSA encryption with a key of
%% 1128 bits, from two Mersenne
%% primes
-module(secret).
-export([main/0]).

%% Modular exponentiation: B to the power of E, modulo N
power(_, 0, _) -> 1;
power(B, E, N) when E rem 2 =:= 0 -> power(B * B rem N, E div 2, N);
power(B, E, N) -> B * power(B, E - 1, N) rem N.

%% Modular inverse, by the extended Euclidean algorithm
inverse(A, N) -> (inverse(A, N, 1, 0) + N) rem N.
inverse(1, _, X, _) -> X;
inverse(A, N, X, Y) -> inverse(N rem A, A, Y - N div A * X, X).

main() ->
    {P, Q} = {(1 bsl 521) - 1, (1 bsl 607) - 1},
    {Public, N} = {65537, P * Q},
    Private = inverse(Public, (P - 1) * (Q - 1)),

    Text = <<"Meet me at the old oak at nine.">>,
    Secret = power(binary:decode_unsigned(Text), Public, N),
    io:format("~p~n~n", [Secret]),
    Plain = power(Secret, Private, N),
    io:format("~s~n", [binary:encode_unsigned(Plain)]).
