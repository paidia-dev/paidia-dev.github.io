\ A new word is made of older ones.
: STARS ( n -- ) 0 DO [CHAR] * EMIT LOOP ;
: SQUARE ( n -- n*n ) DUP * ;
: ROW ( n -- ) DUP 2 .R SPACE SQUARE STARS CR ;
: SQUARES ( n -- ) 1+ 1 DO I ROW LOOP ;

5 SQUARES
