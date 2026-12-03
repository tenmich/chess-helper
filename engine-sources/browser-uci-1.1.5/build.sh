#!/usr/bin/env bash
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
scratch=$(mkdir -p "${1:?Pass a build directory}" && cd "$1" && pwd)
source_engine=${2:?Pass an engine ID}
out="$scratch/out"
src="$scratch/$source_engine"
mkdir -p "$out" "$src"

fetch_source() {
  curl -fsSL "https://codeload.github.com/$1/tar.gz/refs/tags/$2" |
    tar -xz --strip-components=1 -C "$src"
}

fetch_checked() {
  curl -fsSL "$1" -o "$2"
  printf '%s  %s\n' "$3" "$2" | sha256sum --check --status
}

case "$source_engine" in
  arasan) fetch_source jdart1/arasan-chess v22.2.0 ;;
  cheng)
    fetch_checked "https://raw.githubusercontent.com/lukasmonk/lucaschessR6/4bd66bb9cb1d55bd66156f8de8e128e52f66ba79/bin/OS/linux/Engines/cheng/src.7z" \
      "$scratch/cheng.7z" 21dfa590c9023e2bfe57aab20b628413e51c7768eef2559eeda1667784e834d6
    7z x -y "-o$src" "$scratch/cheng.7z"
    ;;
  ct800)
    fetch_checked https://www.ct800.net/downloads/ct800-v1.46.zip \
      "$scratch/ct800.zip" 61647c7146fd8b3219c36dc987130d92be9f0fe37d494bb41aee192c930aa1c6
    unzip -q "$scratch/ct800.zip" -d "$scratch"
    src="$scratch/ct800-v1.46"
    ;;
  reckless)
    fetch_source codedeliveryservice/Reckless v0.9.0
    mkdir -p "$src/networks"
    fetch_checked https://github.com/codedeliveryservice/RecklessNetworks/releases/download/networks/v54-5478683c.nnue \
      "$src/networks/v54-5478683c.nnue" 5478683cb1bababde29ae8f29468a99846726548fc6a0ed54cac40ab6d38efbf
    ;;
  starzix) fetch_source zzzzz151/Starzix 6.1 ;;
  texel) fetch_source peterosterlund2/texel 1.08 ;;
  viridithas)
    fetch_source cosmobobak/viridithas v20.0.0
    fetch_checked https://github.com/cosmobobak/viridithas-networks/releases/download/v109/sandhi-s2-b200.nnue.zst \
      "$src/viridithas.nnue.zst" 066c172e22c25ee3d3b4084ad44ff761426f906a9c536cabd0127d17413d0585
    cp "$here/viridithas-Cargo.lock" "$src/Cargo.lock"
    ;;
  *) printf 'Unknown engine %s\n' "$source_engine" >&2; exit 2 ;;
esac

cd "$src"
patch_file="$here/$source_engine.patch"
# Normalize CRLF on files edited by the port so the patch applies to ZIP and tar sources.
while IFS= read -r path; do
  sed -i 's/\r$//' "$path"
done < <(sed -n 's/^--- a\///p' "$patch_file")
patch -p1 < "$patch_file"

common=(-O2 -DNDEBUG --js-library "$here/input.js" -sASYNCIFY=1
  -sASYNCIFY_STACK_SIZE=131072 -sSTACK_SIZE=2097152 -sMODULARIZE=1
  -sEXPORT_NAME=createUci -sENVIRONMENT=worker -sALLOW_MEMORY_GROWTH=1
  -sDYNAMIC_EXECUTION=0 -sINCOMING_MODULE_JS_API=wasmBinary,print,printErr,nextLine)
case "$source_engine" in
  arasan)
    cd src
    mapfile -t sources < <(python3 - <<'PY'
import re
from pathlib import Path
makefile = Path("Makefile").read_text().replace("\\\n", " ")
sources = re.search(r"^ARASANX_SOURCES\s*=([^\n]+)", makefile, re.M)[1]
print(*sources.replace("$(UNIT_TEST_SRC)", "").split(), sep="\n")
PY
)
    em++ "${common[@]}" -std=c++14 -DSMP -DSMP_STATS -DARASAN_VERSION=22.2.0 "${sources[@]}" -o "$out/arasan.js"
    ;;
  cheng)
    cd src/cheng4
    em++ "${common[@]}" -std=c++14 allinone.cpp -o "$out/cheng.js"
    ;;
  ct800)
    cd source/application-uci
    emcc "${common[@]}" -std=gnu99 -DNO_MONO_COND play.c tuner.c kpk.c eval.c move_gen.c \
      hashtables.c search.c util.c book.c kpk_table.c bookdata.c -o "$out/ct800.js"
    ;;
  reckless|viridithas)
    export CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=4
    export RUSTFLAGS='-C link-arg=-zstack-size=8388608 -C strip=symbols'
    cargo build --locked --target wasm32-wasip1 --release --no-default-features
    wasm-opt -O2 --all-features --asyncify --pass-arg=asyncify-imports@env.chess_read_line \
      "target/wasm32-wasip1/release/$source_engine.wasm" -o "$out/$source_engine.wasm"
    ;;
  starzix)
    em++ "${common[@]}" -std=c++23 -fconstexpr-steps=100000000 --embed-file src/net.bin@/netz \
      src/main.cpp -o "$out/starzix.js"
    ;;
  texel)
    lib=lib/texellib
    objects=()
    for file in "$lib"/gtb/*.c "$lib"/gtb/sysport/*.c "$lib"/gtb/compression/*.c "$lib"/gtb/compression/lzma/*.c; do
      object="$out/gtb-${file##*/}.o"
      emcc -O2 -DNDEBUG -I"$lib/gtb/sysport" -I"$lib/gtb/compression" -I"$lib/gtb/compression/lzma" -c "$file" -o "$object"
      objects+=("$object")
    done
    em++ "${common[@]}" -std=c++14 -fexceptions -I"$lib" "$lib"/*.cpp "$lib"/util/*.cpp \
      "$lib"/syzygy/*.cpp app/texel/*.cpp "${objects[@]}" -o "$out/texel.js"
    ;;
esac
gzip -n -3 -c "$out/$source_engine.wasm" > "$out/$source_engine.wasm.gz"
