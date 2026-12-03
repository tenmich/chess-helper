# Browser UCI engine sources for Chess Helper 1.1.5

The corresponding engine sources are the upstream archives below together with this directory's patches and build script. The WebAssembly files run as single-threaded UCI processes in dedicated browser workers. Native tablebases, engine executables and extra worker threads are outside these builds.

| Engine | Upstream source | License |
| --- | --- | --- |
| Starzix 6.1 | [Starzix 6.1 tag and bundled NNUE weights](https://github.com/zzzzz151/Starzix/tree/6.1) | [WTFPL](licenses/starzix.txt) |
| Viridithas 20.0.0 | [Viridithas v20.0.0 tag](https://github.com/cosmobobak/viridithas/tree/v20.0.0) and [Sandhi network v109](https://github.com/cosmobobak/viridithas-networks/releases/tag/v109) | [MIT](licenses/viridithas.txt), [CC0 weights](https://github.com/cosmobobak/viridithas-networks) |
| Reckless 0.9.0 | [Reckless v0.9.0 tag](https://github.com/codedeliveryservice/Reckless/tree/v0.9.0) and [upstream network v54-5478683c](https://github.com/codedeliveryservice/RecklessNetworks/releases/download/networks/v54-5478683c.nnue) | [GPL-3.0](licenses/reckless.txt) |
| Arasan 22.2.0 | [Arasan v22.2.0 tag](https://github.com/jdart1/arasan-chess/tree/v22.2.0) | [MIT](licenses/arasan.txt) |
| Cheng 4.40 | [Unmodified source archive distributed by Lucas Chess](https://github.com/lukasmonk/lucaschessR6/blob/4bd66bb9cb1d55bd66156f8de8e128e52f66ba79/bin/OS/linux/Engines/cheng/src.7z) | [zlib-compatible](licenses/cheng.txt) |
| CT800 1.46 | [CT800 V1.46 source and release archive](https://www.ct800.net/sw-release-v146) | [GPL-3.0-or-later](licenses/COPYING.txt) |
| Texel 1.08 | [Texel 1.08 tag](https://github.com/peterosterlund2/texel/tree/1.08) | [GPL-3.0-or-later](licenses/texel.txt), [Gaviota tablebase library notice](licenses/texel-gtb.txt) |

The Cheng archive identifies itself as **Cheng 4.40**. Martin Sedlák described 4.40 as the official release following 4.40dev and stated that there had been no progress since the development build. [Author's release announcement](https://talkchess.com/viewtopic.php?p=878577#p878577)

Use Emscripten 4.0.21 for the C and C++ engines and Rust 1.93.0 with the `wasm32-wasip1` target plus Binaryen for the Rust engines. Put the toolchains on `PATH` and run the following command against an empty build folder for each engine.

```sh
./build.sh /path/to/build-folder ct800
```

Replace `ct800` with `arasan`, `cheng`, `reckless`, `starzix`, `texel` or `viridithas` to build the other engines. The build remains in the selected folder and the compiled files are written to its `out/` directory. Engine archive and weight checksums are pinned in the build script where standalone downloads are used. Published asset hashes are in [SHA256SUMS](../../engines/1.1.5/SHA256SUMS).
