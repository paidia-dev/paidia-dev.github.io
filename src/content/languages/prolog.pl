% How Elizabeth II and Prince Philip
% were related: common ancestors

% child(X, Y): X is a child of Y.
child(elizabeth_ii, george_vi).
child(george_vi, george_v).
child(george_v, edward_vii).
child(george_v, alexandra).
child(edward_vii, victoria).
child(alexandra, christian_ix).

child(philip, andrew).
child(philip, alice).
child(andrew, george_of_greece).
child(george_of_greece, christian_ix).
child(alice, victoria_of_hesse).
child(victoria_of_hesse, alice_of_hesse).
child(alice_of_hesse, victoria).

% up(X, Y, N): Y is N generations above X.
up(X, Y, 1) :- child(X, Y).
up(X, Z, N) :- child(X, Y), up(Y, Z, M), N is M + 1.

% First cousins have a grandparent in common: N = 2 and M = 2.
cousins(X, Y, Ancestor, Degree, Removed) :-
    up(X, Ancestor, N), up(Y, Ancestor, M),
    Degree is min(N, M) - 1, Removed is abs(N - M).

?- cousins(elizabeth_ii, philip, Ancestor, Degree, Removed).
