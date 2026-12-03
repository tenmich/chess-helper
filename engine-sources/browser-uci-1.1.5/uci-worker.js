const input = [];
let waitingForInput;
let pendingSearch;
let activeSearch;
let started = false;

function nextLine() {
  const item = input.shift();
  if (!item) return new Promise(resolve => { waitingForInput = resolve; });
  if (item.search) activeSearch = item.search;
  return Promise.resolve(item.command);
}

function queueCommands(commands, search) {
  input.push(...commands.map(command => ({ command, search: command.startsWith('go ') ? search : null })));
  if (waitingForInput) {
    const resume = waitingForInput;
    waitingForInput = null;
    nextLine().then(resume);
  }
}

function receiveLine(raw) {
  const line = raw.trim();
  if (!activeSearch) {
    self.postMessage(line);
    return;
  }
  const best = /^bestmove\s+(\S+)/.exec(line);
  if (!best) {
    const info = lc0Info(line);
    if (info) activeSearch.set(info.rank, info.entry);
    return;
  }
  const lines = [...activeSearch].sort(([rankA], [rankB]) => rankA - rankB).map(([, entry]) => entry);
  activeSearch = null;
  pendingSearch = false;
  const bestIndex = lines.findIndex(entry => entry.pv[0] === best[1]);
  if (bestIndex > 0) lines.unshift(...lines.splice(bestIndex, 1));
  self.postMessage({ searchResult: bestIndex < 0 ? null : { lines, bestmove: best[1], risks: {} } });
}

self.onmessage = ({ data }) => {
  if (data.wasm) {
    if (started) return;
    started = true;
    Promise.resolve().then(async () => {
      let wasm = data.wasm;
      if (data.compressed) {
        wasm = typeof DecompressionStream === 'function'
          ? await new Response(new Blob([wasm]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
          : inflateLc0(new Uint8Array(wasm));
      }
      if (typeof createUci === 'function') {
        await createUci({ wasmBinary: wasm, nextLine, print: receiveLine, printErr: line => console.debug(line) });
      } else {
        await startWasiUci(wasm, nextLine, receiveLine);
      }
    }).catch(error => self.postMessage({ error: String(error) }));
    return;
  }
  const commands = Array.isArray(data) ? data : data.commands;
  if (!Array.isArray(data)) {
    if (pendingSearch) {
      self.postMessage({ error: 'UCI worker already searching' });
      return;
    }
    pendingSearch = true;
  }
  queueCommands(commands, Array.isArray(data) ? null : new Map());
};
