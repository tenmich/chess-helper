// The engine's WASI imports cover process startup, clocks, output and randomness.
async function startWasiUci(wasm, nextLine, receiveLine) {
  const encoder = new TextEncoder();
  const decoders = [null, new TextDecoder(), new TextDecoder()];
  const partial = ['', '', ''];
  const argv = encoder.encode('engine\0');
  let exports;
  let asyncStack;
  let wake;
  let resumed;
  const bytes = () => new Uint8Array(exports.memory.buffer);
  const view = () => new DataView(exports.memory.buffer);
  const store32 = (address, value) => view().setUint32(address, value, true);
  const sizePair = (start, end, size1, size2) => {
    store32(start, size1);
    store32(end, size2);
    return 0;
  };
  const imports = {
    env: {
      chess_read_line(pointer, capacity) {
        if (exports.asyncify_get_state() === 2) {
          exports.asyncify_stop_rewind();
          const line = encoder.encode(resumed);
          if (line.length > capacity) throw new Error('UCI input exceeds buffer');
          bytes().set(line, pointer);
          return line.length;
        }
        wake = nextLine();
        exports.asyncify_start_unwind(asyncStack);
        return 0;
      },
    },
    wasi_snapshot_preview1: {
      args_sizes_get: (a, b) => sizePair(a, b, 1, argv.length),
      args_get(pointer, buffer) {
        store32(pointer, buffer);
        bytes().set(argv, buffer);
        return 0;
      },
      environ_sizes_get: (a, b) => sizePair(a, b, 0, 0),
      environ_get: () => 0,
      fd_fdstat_get(fd, pointer) {
        if (fd > 2) return 8;
        bytes().fill(0, pointer, pointer + 24);
        bytes()[pointer] = 2;
        return 0;
      },
      fd_write(fd, iov, count, written) {
        const decoder = decoders[fd];
        if (!decoder) return 8;
        let size = 0;
        const memory = view();
        for (let i = 0; i < count; i++) {
          const start = memory.getUint32(iov + i * 8, true);
          const length = memory.getUint32(iov + i * 8 + 4, true);
          const data = partial[fd] + decoder.decode(bytes().subarray(start, start + length), { stream: true });
          const lines = data.split('\n');
          partial[fd] = lines.pop();
          for (const line of lines) {
            if (fd === 1) receiveLine(line);
            else console.debug(line);
          }
          size += length;
        }
        store32(written, size);
        return 0;
      },
      random_get(pointer, length) {
        const data = bytes().subarray(pointer, pointer + length);
        for (let start = 0; start < length; start += 65536) {
          crypto.getRandomValues(data.subarray(start, start + 65536));
        }
        return 0;
      },
      clock_time_get(id, _precision, pointer) {
        const milliseconds = id === 0 ? Date.now() : performance.now();
        view().setBigUint64(pointer, BigInt(Math.floor(milliseconds * 1000000)), true);
        return 0;
      },
      proc_exit(code) {
        throw new Error('UCI process exited with status ' + code);
      },
    },
  };
  // Disabled native features can leave host imports in the WASI module.
  // Return WASI ENOSYS for file or terminal operations outside the worker API.
  const module = await WebAssembly.compile(wasm);
  for (const entry of WebAssembly.Module.imports(module)) {
    if (entry.module === 'wasi_snapshot_preview1' && !(entry.name in imports[entry.module])) {
      imports[entry.module][entry.name] = () => 52;
    }
  }
  ({ exports } = await WebAssembly.instantiate(module, imports));
  asyncStack = exports.chess_async_stack();
  store32(asyncStack, asyncStack + 8);
  store32(asyncStack + 4, asyncStack + 131072);
  exports._start();
  while (exports.asyncify_get_state() === 1) {
    exports.asyncify_stop_unwind();
    resumed = await wake;
    exports.asyncify_start_rewind(asyncStack);
    exports._start();
  }
}
