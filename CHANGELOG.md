# Chess Helper testing

## 1.1.3

- Hybrid evaluates two additional candidate lines at normal strengths and gives more weight to Maia's common moves among similarly safe options.
- Android can recognize on-screen boards locally and show a hint above other apps.

## 1.1.2 mobile

- Delivered the same menu and assets through bounded scriptlets for the iOS and Android WebViews.
- Kept the controls within the visible viewport and independent of page-body layout changes.
- Preserved open-menu requests made during startup. Temporary marker network failures leave active controls available.

## 1.1.1

- Replaced the selectable Stockfish engine with the single-threaded Stockfish 19 Lite WASM build.
- Preserved the original Hybrid engine and its existing scoring and move selection.
- Opened the original script menu beside the board in wide desktop windows. Compact windows keep the floating panel.
- Matched the desktop shell accents and light or dark appearance to the script menu.

## 1.1.0

- Added a hint-engine selector in Settings. Hybrid remains the default. Stockfish 11 and Lc0 Good Gyal 5 are also available as direct modes.
- Added optional start and destination square outlines that use the menu accent.
- Added an optional evaluation bar with a screen-reader label.
- Enabled analysis hints for either side when viewing a position on supported analysis pages.
- Added position sharing from supported boards to the desktop connector.
- Added a separate testing loader that tracks the testing branch.

