# Stockfish 19 Lite

The standalone Stockfish engine uses the single-threaded WebAssembly assets
`stockfish-19-lite-single.js` and `stockfish-19-lite-single.wasm` from
[Stockfish.js v19.0.1](https://github.com/nmrugg/stockfish.js/releases/tag/v19.0.1).
The corresponding source and build scripts are in the
[v19.0.1 source tree](https://github.com/nmrugg/stockfish.js/tree/v19.0.1).

Chess Helper keeps the upstream Emscripten factory and opens it with the original
WASM bytes in the `wasmBinary` option. The included worker connects the engine's
UCI commands and output to the app. Stockfish.js is distributed under GPLv3.
