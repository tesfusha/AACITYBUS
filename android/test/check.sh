#!/bin/sh
# the rule in the app (GetOff.java) against the rule in the page (alarm.js)
cd "$(dirname "$0")/.." && T=$(mktemp -d) && node ../tests/alarm.test.cjs "$T/rides" && javac -d "$T" app/src/main/java/et/lalosolutions/addisbus/GetOff.java test/Rides.java && java -cp "$T" et.lalosolutions.addisbus.Rides "$T/rides"; R=$?; rm -rf "$T"; exit $R
