# Chess Helper changelog

## 1.1.5 — 2026-12-03

### Engines

- Added Starzix 6.1, Viridithas 20.0.0, Reckless 0.9.0, Arasan 22.2.0, Cheng 4.40, CT800 1.46, and Texel 1.08 to **Settings → Hint engine**.
- Published single-threaded WebAssembly builds that run in dedicated browser workers. Each optional engine downloads only when selected. The two largest downloads are Reckless at about 44 MiB and Viridithas at about 51 MiB.
- Enabled multiple candidate lines where the engine supports MultiPV. Starzix, CT800, and Viridithas return one line in these builds.
- Preserved Hybrid as the default. Stockfish 19 Lite and Lc0 Good Gyal 5 remain available.
- Cheng identifies itself as **Cheng 4.40**, the official release that followed 4.40dev.

### Hybrid move selection

- Extended Maia candidate checks to the strength levels where Hybrid uses Stockfish to verify tactics. If the first search misses a plausible human move, Hybrid can verify up to three additional Maia candidates in a single bounded search.
- Applied depth and score checks to the additional candidates. Existing safeguards keep immediate mates and full-strength choices on their original path.

### Packaging and verification

- Updated the GitHub loader and published the obfuscated `helper.js` as version 1.1.5. The loader still downloads from `main` and honors the `67` activation marker.
- Added upstream source references, browser port patches, license notices, build instructions, and SHA-256 checksums for the new engine assets.
- Tested each engine's UCI handshake, legal moves for both sides, the evaluation bar, and saved engine selection on Chromium and WebKit. Checked Hybrid on seven positions across the Elo slider and verified Maia candidate filtering separately.

## 1.1.4 — 2026-12-03

- Added the engine selector in Settings. Hybrid remains the default, with Stockfish 19 Lite and Lc0 Good Gyal 5 available as standalone choices.
- Added an optional evaluation bar and accent-colored outlines for the suggested move's start and destination squares.
- Added hints for either side to move on supported analysis and study pages.
- Added board position and orientation sharing with the desktop connector. The shared menu docks next to the board in compatible wide desktop windows.
- Promoted the tested mobile viewport and host-page styling fixes into the shared menu.

## 1.0.11 — 2026-12-03

- Added the Chess Helper icon to the menu header, move hint card and author link.
- Hybrid now gives more weight to moves that Maia considers common among candidates with comparable evaluations.
- Hybrid searches up to two extra candidate lines at regular strength. Forced mates and the full-strength selection keep priority.
- Published the stable userscript loader with the new icon and update metadata.
