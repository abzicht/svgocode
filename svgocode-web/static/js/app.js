/**
 * Copyright (C) 2026 Abzicht (https://github.com/abzicht)
 *
 * This program is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * This program is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with this program.  If not, see <https://www.gnu.org/licenses/>.
 */
window.svgocodeWasmReady = async () => {
  message.textContent = 'SVGOCODE ready.';
};

const go = new Go();
const wasmURL = document.querySelector('#initial-configs')?.dataset.wasmUrl || 'build/svgocode.wasm';
WebAssembly.instantiateStreaming(fetch(wasmURL), go.importObject)
  .then(({ instance }) => go.run(instance))
  .catch(async () => {
    const response = await fetch(wasmURL);
    const bytes = await response.arrayBuffer();
    const { instance } = await WebAssembly.instantiate(bytes, go.importObject);
    go.run(instance);
  })
  .catch((error) => {
    message.textContent = `Could not start WebAssembly: ${error.message}`;
    message.dataset.status = 'error';
  });
