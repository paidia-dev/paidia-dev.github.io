% Three colours for six countries: no two neighbours look alike.
country(1..6).
border(1,2; 1,3; 1,4; 2,4; 2,5; 2,6; 3,4; 3,5; 4,5; 5,6).
colour(red; green; blue).

% Each country gets one colour.
{ paint(X,C) : colour(C) } = 1 :- country(X).

% Neighbours must differ.
:- border(X,Y), paint(X,C), paint(Y,C).

% As little red as can be, and blue rather for high numbers.
#minimize { 9,X : paint(X,red); X,X : paint(X,green) }.

#show paint/2.
