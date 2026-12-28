-module(relay).
-export([main/0]).

%% Each process waits for a number and sends it on, one larger.
pass(Next) ->
    receive N -> Next ! N + 1 end.

main() ->
    Chain = fun(_, Next) -> spawn(fun() -> pass(Next) end) end,
    First = lists:foldl(Chain, self(), lists:seq(1, 1000)),
    First ! 0,
    receive N -> io:format("~p processes passed it on.~n", [N]) end.
