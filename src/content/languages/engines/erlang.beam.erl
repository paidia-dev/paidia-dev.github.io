-module(powers).
-export([main/0]).

%% Regular expressions, and numbers of any size
main() ->
    Text = "2^8 is small and 2^300 is not.",
    Found = [{capture, [1], list}, global],
    {match, Powers} = re:run(Text, "2\\^(\\d+)", Found),
    [io:format("2^~s = ~p~n", [N, 1 bsl list_to_integer(N)])
     || [N] <- Powers].
