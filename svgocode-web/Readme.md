# SVGOCODE Web

A static browser interface for the SVGOCODE Go package. The simulator is compiled to WebAssembly, so a loaded page runs entirely locally.

## Build and run

From the repository root:

```sh
make web
```

Then open `http://localhost:1313`. A web server is needed because browsers do not allow a WebAssembly module to be fetched from `file://`.

`make web` creates `static/build/svgocode.wasm`, copies the matching Go runtime helper to `static/js/wasm_exec.js`, builds the Hugo site, and starts a local server. Re-run it after modifying the Go bridge or the SVGOCODE package.
