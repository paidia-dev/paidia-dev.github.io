// A story that returns to the same place. The text at the platform
// changes with each visit, and {platform} counts the visits.
VAR key = false

-> platform

=== platform ===
{ stopping:
- It is two minutes to midnight. You are waiting for the last train.
- It is two minutes to midnight again.
- It is still two minutes to midnight.
}
+   [Wait for the train] -> wait
+   {not key} [Ask the guard] -> guard
+   {key} [Wind the station clock] -> clock

=== wait ===
You wait ten minutes. No train comes, and the clock has not moved.
-> platform

=== guard ===
"The clock has stopped," the guard says. "The train leaves at midnight." He gives you the key of the clock.
~ key = true
-> platform

=== clock ===
You wind the clock. It strikes twelve, and the train comes in. You were on the platform {platform} times.
-> END
