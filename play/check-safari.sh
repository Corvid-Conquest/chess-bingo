#!/bin/sh
# Plays the browser version in Safari on the iPhone Simulator that ios/check-simulator.sh left running.
# Saves screenshots in ios/build/check and fails if a stage is not reached.
cd "$(dirname "$0")/.." || exit 1
out=ios/build/check; site=ios/build/safari; log=ios/build/safari.log; notes=ios/build/safari-notes.log; url=http://localhost:8123/play/
rm -rf "$site"; mkdir -p "$out" "$site" ios/build/empty; cp -r play "$site/play"

cat >> "$site/play/index.html" <<'JS'
<script>(async function(){
// notes go to a second server, which stays on when the game's own server is stopped
var say=function(k,v){v='?'+encodeURIComponent(v);fetch('http://localhost:8124/log/'+k+v,{mode:'no-cors'}).catch(function(){});return fetch('/log/'+k+v).catch(function(){})},wait=function(ms){return new Promise(function(r){setTimeout(r,ms)})};
// report a stage, then hold it until the screenshot is taken
var hold=async function(k,v){await say(k,v);for(var i=0;i<120;i++){try{if((await fetch('/done-'+k,{cache:'no-store'})).ok)return}catch(e){return}await wait(1000)}};
var pick=function(id,i){$(id).previousElementSibling.children[i].onclick()};
var size=function(){var low=0;document.querySelectorAll('body>*').forEach(function(e){if(getComputedStyle(e).position!='fixed')low=Math.max(low,e.getBoundingClientRect().bottom)});return 'window '+innerWidth+'x'+innerHeight+', lowest item ends at '+Math.round(low)+(low>innerHeight+1?' CUT OFF':'')};
addEventListener('error',function(e){say('error',e.message)});
say('open',navigator.serviceWorker.controller?'from storage':'from the server');
await wait(6000);await hold('menu',size()+', Home Screen hint '+($('keep')?'shown':'MISSING'));
pick('tc',5);pick('bg',1);$('start').onclick();await wait(2500);await hold('bingo',size());
pick('bg',0);$('start').onclick();$('cb').onclick();
for(var i=0;i<40&&!/Stockfish . depth/.test($('coach').innerText);i++)await wait(500);
await wait(2000);await hold('coach',$('coach').innerText.slice(0,40)+' | '+size());
var n=0;for(var k of await caches.keys())n+=(await(await caches.open(k)).keys()).length;await hold('stored',n+' files');
})()</script>
JS
python3 -m http.server 8123 --directory "$site" >"$log" 2>&1 & server=$!
python3 -m http.server 8124 --directory ios/build/empty >"$notes" 2>&1 & listener=$!
trap 'kill $server $listener 2>/dev/null' EXIT
fail=0
stage() { # wait for the page to report a stage, then take a screenshot
  for i in $(seq 90); do
    if grep -q "/log/$1?" "$log"; then sleep 2; xcrun simctl io booted screenshot "$out/safari-$1.png"; touch "$site/done-$1"; return; fi
    sleep 1
  done
  xcrun simctl io booted screenshot "$out/safari-$1-missing.png"; echo "Safari did not reach: $1"; fail=1
}
sleep 1; xcrun simctl openurl booted "$url"
stage menu; stage bingo; stage coach; stage stored

# Stop the game's server and restart Safari. The game should open from storage, and Stockfish should run.
kill $server; wait $server 2>/dev/null
curl -s -o /dev/null "$url" && { echo "The server is still on, so this is not an offline test"; fail=1; }
xcrun simctl terminate booted com.apple.mobilesafari; sleep 2
seen=$(wc -l < "$notes"); begin=$(date +%s); xcrun simctl openurl booted "$url"
offline() { # wait for Safari to report $1 while offline
  for i in $(seq 150); do
    if tail -n +$((seen + 1)) "$notes" | grep -q "$1"; then echo "Offline: $2 after $(($(date +%s) - begin)) s"; return; fi
    sleep 1
  done
  echo "Offline: $2 did not happen"; fail=1
}
offline '/log/open?from%20storage' 'game opened from storage'
offline '/log/coach?[^ ]*Stockfish' 'Stockfish answered'
xcrun simctl io booted screenshot "$out/safari-offline.png"

echo "Reported by Safari:"; grep -o '/log/[^ ]*' "$log" | python3 -c 'import sys,urllib.parse;print(urllib.parse.unquote(sys.stdin.read()))'
grep -q '/log/error' "$log" && fail=1
grep -qE 'CUT%20OFF|hint%20MISSING' "$log" && fail=1
grep -q '/log/coach?[^ ]*Stockfish' "$log" || fail=1
exit $fail
