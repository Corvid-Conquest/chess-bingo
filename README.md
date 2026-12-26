# Chess Bingo website

The website for Chess Bingo, a chess game for Android and iPhone where checkmate or five in a row wins. It is served by GitHub Pages from the root of the `main` branch.

- `index.html` is the whole page, including the playable board.
- `img/` holds the icon, two app screenshots and two piece images.
- `ChessBingo-v18.apk` and `ChessBingo-v18.ipa` are the Android and iPhone downloads.
- `ios/` is the iPhone project. GitHub builds it with the "Build iPhone app" workflow each time it changes.
- `THIRD-PARTY.md` lists other people's work in the app and on the site, and `licenses/` holds the licence texts.

## Releasing a new version

1. Update the game files in `ios/web/` and the version in `ios/Info.plist`, then push.
2. In the Actions tab, open the "Build iPhone app" run. Download `ChessBingo-ipa`, and check `simulator-screenshots` to see the app running.
3. Add the new APK and IPA files here.
4. In the "Get Chess Bingo" section of `index.html`, update the file names, version, sizes and SHA-256 values.
5. Update `THIRD-PARTY.md` if the app's libraries or piece sets changed.
