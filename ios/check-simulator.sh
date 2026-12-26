#!/bin/sh
# Runs the app in an iPhone Simulator and saves two screenshots: the menu, and a game with the coach on.
# The second one shows whether Stockfish starts on iOS. Needs a Mac with Xcode.
set -e
cd "$(dirname "$0")"
OUT=build/check; APP=$OUT/ChessBingo.app; ID=com.example.chessbingo
rm -rf "$OUT"; mkdir -p "$APP"
xcrun -sdk iphonesimulator swiftc -target "$(uname -m)-apple-ios15.0-simulator" -parse-as-library -O App.swift -o "$APP/ChessBingo"
cp Info.plist icons/*.png "$APP/"; cp -R web "$APP/web"
plutil -replace CFBundleSupportedPlatforms -json '["iPhoneSimulator"]' "$APP/Info.plist"
plutil -replace DTPlatformName -string iphonesimulator "$APP/Info.plist"
codesign -s - --force "$APP"

PHONE=$(xcrun simctl list devices available | grep -E '^ +iPhone' | head -1 | grep -oE '[0-9A-F-]{36}')
xcrun simctl list devices available | grep "$PHONE"
xcrun simctl bootstatus "$PHONE" -b >/dev/null
xcrun simctl install "$PHONE" "$APP"
xcrun simctl launch "$PHONE" $ID
sleep 12
xcrun simctl io "$PHONE" screenshot "$OUT/menu.png"
xcrun simctl terminate "$PHONE" $ID

# Same app again, with a script that starts a plain chess game with no clock and opens the coach.
# The coach panel should say "Stockfish", not "Bingo engine".
cat >> "$APP/web/index.html" <<'JS'
<script>setTimeout(function(){
var pick=function(id,i){$(id).previousElementSibling.children[i].onclick()};
pick('tc',5);pick('bg',0);$('start').onclick();$('cb').onclick();
setTimeout(function(){$('coach').scrollIntoView(false)},8000)},5000)</script>
JS
codesign -s - --force "$APP"
xcrun simctl install "$PHONE" "$APP"
xcrun simctl launch "$PHONE" $ID
sleep 20
xcrun simctl io "$PHONE" screenshot "$OUT/coach.png"
