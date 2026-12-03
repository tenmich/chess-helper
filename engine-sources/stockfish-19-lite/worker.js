let search = null;

function receiveStockfish(raw) {
  const line = raw.trim().replace(/ bmc [-+\d.eE]+$/, '');
  if (!search) {
    self.postMessage(line);
    return;
  }
  const best = /^bestmove (\S+)/.exec(line);
  if (!best) {
    const info = lc0Info(line);
    if (info) search.set(info.rank, info.entry);
    return;
  }
  const lines = [...search].sort(([a], [b]) => a - b).map(([, line]) => line);
  search = null;
  const bestIndex = lines.findIndex(line => line.pv[0] === best[1]);
  if (bestIndex > 0) lines.unshift(...lines.splice(bestIndex, 1));
  self.postMessage({ searchResult: bestIndex < 0 ? null : { lines, bestmove: best[1], risks: {} } });
}

let queue = self.createStockfish19({ wasmBinary: embeddedStockfish19, listener: receiveStockfish }).then(async module => {
  while (module._isReady && !module._isReady()) await new Promise(resolve => setTimeout(resolve, 10));
  return module;
});
queue.catch(error => self.postMessage({ error: String(error) }));

self.onmessage = ({ data }) => {
  queue = queue.then(async module => {
    const commands = Array.isArray(data) ? data : data.commands;
    if (!Array.isArray(data)) search = new Map();
    for (const command of commands) {
      await module.ccall('command', null, ['string'], [command], { async: command.startsWith('go ') });
    }
    return module;
  });
  queue.catch(error => self.postMessage({ error: String(error) }));
};
