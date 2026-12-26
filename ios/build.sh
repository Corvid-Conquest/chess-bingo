#!/bin/sh
# Makes ChessBingo.ipa (unsigned). Needs a Mac with Xcode.
set -e
cd "$(dirname "$0")"
APP=build/Payload/ChessBingo.app
rm -rf build ChessBingo.ipa
mkdir -p "$APP"
xcrun -sdk iphoneos swiftc -target arm64-apple-ios15.0 -parse-as-library -O App.swift -o "$APP/ChessBingo"
cp Info.plist icons/*.png "$APP/"
cp -R web "$APP/web"
(cd build && zip -qr ../ChessBingo.ipa Payload)
echo "Built ChessBingo.ipa"
