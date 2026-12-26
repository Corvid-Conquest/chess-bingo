# Chess Bingo website

The website for Chess Bingo, an Android chess game where checkmate or five in a row wins. It is served by GitHub Pages from the root of the `main` branch.

- `index.html` is the whole page, including the playable board.
- `img/` holds the icon, two app screenshots and two piece images.
- `ChessBingo-v18.apk` is the app download.
- `THIRD-PARTY.md` lists other people's work in the app and on the site, and `licenses/` holds the licence texts.

## Releasing a new version

1. Add the new APK file.
2. In `index.html`, set `APK_URL` to its name.
3. Update the version number, size and SHA-256 in the "Get Chess Bingo for Android" section.
4. Update `THIRD-PARTY.md` if the app's libraries or piece sets changed.
