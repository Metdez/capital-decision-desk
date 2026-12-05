#!/usr/bin/env bash
# Live eval of the Ask agent. Prints PASS/FAIL per case. Usage: bash scripts/eval-agent.sh [base_url]
U=${1:-https://capital-desk.zh-a16.workers.dev}
fails=0

# ask <question> [building_id] [thread_id] -> response JSON on stdout
ask() {
  python3 -c 'import json,sys; q,b,t=sys.argv[1:4]; print(json.dumps({"messages":[{"role":"user","content":q}], **({"building_id":b} if b else {}), **({"thread_id":t} if t else {})}))' "$1" "${2:-}" "${3:-}" |
    curl -s -m 90 -X POST "$U/api/agent/chat" -H 'content-type: application/json' -H 'X-Demo-User: director' --data-binary @-
}

# check <name> <json> <python expr over r (response dict) and a (answer)>
check() {
  local ok
  ok=$(printf '%s' "$2" | python3 -c 'import json,sys
try: r=json.load(sys.stdin)
except Exception: r={}
a=r.get("answer") or ""
print("PASS" if eval(sys.argv[1]) else "FAIL")' "$3")
  [ "$ok" = PASS ] || fails=$((fails+1))
  printf '%s  %s (%ss)\n' "$ok" "$1" "$SECS"
  [ "$ok" = PASS ] || printf '      %s\n' "$(printf '%s' "$2" | head -c 600)"
}

timed() { local t0=$SECONDS; R=$(ask "$@"); SECS=$((SECONDS-t0)); }

timed "Which featured buildings have conflicting sources?"
check "1 portfolio conflicts names BPS-049 / 1998, cited" "$R" '"BPS-049" in a and "1998" in a and len(r.get("citations",[]))>=1'

timed "When was the roof installed?" BPS-049
check "2 BPS-049 roof year shows 1998 and 2016" "$R" '"1998" in a and "2016" in a'

timed "Is the boiler eligible for Accelerated Repair?" BPS-124
check "3 BPS-124 boiler not ARP-eligible, cited" "$R" '"not" in a.lower() and len(r.get("citations",[]))>=1'

timed "How big is the FY27 capital plan?"
check "4 FY27 capital plan size" "$R" '"579" in a or "659" in a'

timed "Remember: I present to the School Committee on Dec 10 and want roof issues first."
sleep 15
timed "What do you remember about my priorities?"
check "5 memory round-trip (needs package M)" "$R" '"roof" in a.lower() and len(r.get("memories_used") or [])>=1'

echo "$fails failed"
exit $fails
