parent(tom, bob).
parent(tom, liz).
parent(bob, ann).
parent(ann, jim).

ancestor(X, Y) :- parent(X, Y).
ancestor(X, Z) :- parent(X, Y), ancestor(Y, Z).

% One rule answers both questions.
?- ancestor(tom, Who).
?- ancestor(Who, jim).
