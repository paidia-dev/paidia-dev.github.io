# Failed logins per address
log='02:14 Failed password for root from 203.0.113.9
02:14 Failed password for admin from 203.0.113.9
02:15 Failed password for root from 198.51.100.23
02:15 Failed password for guest from 203.0.113.9
02:17 Failed password for root from 203.0.113.9
08:01 Accepted password for maria from 192.0.2.44
08:20 Failed password for maria from 192.0.2.44
11:32 Failed password for root from 198.51.100.23'

grep Failed <<<"$log" | awk '{ print $NF }' |
  sort | uniq -c | sort -rn |
  while read -r times address; do
    printf '%-14s ' "$address"
    printf '█%.0s' $(seq "$times")
    echo " $times"
    if ((times >= 3)); then echo "$address" >>blocked.txt; fi
  done

# ShellCheck: the unquoted $(...) is split into words.
echo Blocked: $(cat blocked.txt)
