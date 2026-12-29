% Kidney paired donation: donors who do not fit their own patient
% give to the patient of another pair, as many as possible.

% fits(X,Y): the donor of pair X fits the patient of pair Y.
fits(ada,cem; ada,eva; cem,dan; dan,ada; eva,cem; eva,finn;
     finn,gil; gil,eva; gil,dan; hugo,ada; hugo,gil).

% A donor gives once at most, a patient has one donor, and a pair
% gives only if it receives.
{ gives(X,Y) : fits(X,Y) } 1 :- fits(X,_).
:- gives(X,Z), gives(Y,Z), X < Y.
:- gives(X,_), not gives(_,X).

#maximize { 1,X,Y : gives(X,Y) }.

% The graph: who fits whom, with a thick line for each donation.
#show gives/2.
#show edge(X,Y) : fits(X,Y).
#show attr(edge,(X,Y),penwidth,3) : gives(X,Y).
#show attr(graph,default,dir,forward).
