# Third-party parts in Chess Bingo

This lists the work by other people in `ChessBingo-v18.apk`, `ChessBingo-v18.ipa`, the browser version and on the website. It doesn't set out a licence for Chess Bingo itself.

## In the app

Both apps and the browser version contain the same files. The paths below are for Android. In the iPhone app, `assets/` is `web/`. In the browser version, it is `play/`.

### Stockfish.js 17.1

The chess engine behind the chess bots and chess analysis.

- **Files:** `assets/sf/stockfish-17.1-lite-single-03e3232.js` and `.wasm`. Both are byte-for-byte the same as in the npm package `stockfish` 17.1.0.
- **Copyright:** © 2025 Chess.com, LLC. Based on Stockfish, © T. Romstad, M. Costalba, J. Kiiski, G. Linscott and other contributors. See [the full author list](licenses/Stockfish-AUTHORS.txt).
- **Licence:** GNU General Public License, version 3. [Full text](licenses/GPL-3.0.txt).
- **Source code:** [Stockfish.js](https://github.com/nmrugg/stockfish.js), [Stockfish](https://github.com/official-stockfish/Stockfish)
- **Neural network:** [nn-9067e33176e](https://tests.stockfishchess.org/nns?network_name=nn-9067e33176e), by Linmiao Xu (linrock), as credited in the engine file.

### MQTT.js 5.10.4

Carries moves in online games.

- **File:** `assets/mqtt.min.js`. It is byte-for-byte the same as in the npm package `mqtt` 5.10.4.
- **Copyright:** © 2015-2016 MQTT.js contributors, © 2011-2014 Adam Rudd
- **Licence:** MIT
- **Source code:** [MQTT.js](https://github.com/mqttjs/MQTT.js)

The file also contains code from these libraries:

- **MIT:** `abort-controller`, `bl`, `debug`, `esbuild-plugin-polyfill-node`, `fast-unique-numbers`, `js-sdsl`, `mqtt-packet`, `ms`, `number-allocator`, `process`, `process-nextick-args`, `readable-stream`, `rfdc`, `safe-buffer`, `string_decoder`, `worker-timers`, `worker-timers-broker`, `ws`
- **ISC:** `inherits`, `lru-cache`
- **BSD-3-Clause:** `ieee754`
- **Apache-2.0:** `@jspm/core`

[Licence texts for MQTT.js and these libraries](licenses/MQTT.js.txt)

### Piece sets

| Set in the app | Files | Source | Licence |
| --- | --- | --- | --- |
| Classic | `assets/p/cburnett/` | Colin M.L. Burnett (Cburnett). From the [Lichess source code](https://github.com/lichess-org/lila) | Offered under a choice of GFDL 1.2 or later, CC BY-SA 3.0, 3-clause BSD, or GPL 2 or later, as stated on [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Chess_nlt45.svg) |
| Merida | `assets/p/merida/` | From the [Lichess source code](https://github.com/lichess-org/lila) | See the COPYING file there |
| Chessnut | `assets/p/chessnut/` | From the [Lichess source code](https://github.com/lichess-org/lila) | See the COPYING file there |

## On the website

- **Pieces:** the Classic set, plus the white knight from Merida and Chessnut, as listed above.
- **Fonts:** Alfa Slab One and Albert Sans, both under the SIL Open Font License 1.1. They load from Google Fonts and aren't stored in this repository.
