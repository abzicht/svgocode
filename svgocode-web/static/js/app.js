/** Register named PlotterConfig profiles through the Go WebAssembly bridge. */
const configForm = document.querySelector('#plotter-config-form');
const configMessage = document.querySelector('#config-message');
const configPreview = document.querySelector('#config-preview');
const saveConfigButton = document.querySelector('#save-config');

function setConfigMessage(text, status = '') {
  if (!configMessage) return;
  configMessage.textContent = text;
  configMessage.dataset.status = status;
}

function number(form, name) { return Number(form.elements[name].value); }

function buildConfig(form) {
  return {
    gprefix: form.elements.gprefix.value,
    gsuffix: form.elements.gsuffix.value,
    'length-unit': form.elements.unit.value,
    plate: {
      center: { x: number(form, 'plate.center.x'), y: number(form, 'plate.center.y') },
      min: { x: number(form, 'plate.min.x'), y: number(form, 'plate.min.y'), z: number(form, 'plate.min.z') },
      max: { x: number(form, 'plate.max.x'), y: number(form, 'plate.max.y'), z: number(form, 'plate.max.z') },
    },
    'drawing-height': number(form, 'drawing-height'),
    'retract-height': number(form, 'retract-height'),
    'draw-speed': number(form, 'draw-speed'),
    'retract-speed': number(form, 'retract-speed'),
    'remove-comments': form.elements['remove-comments'].checked,
    'mirror-x-axis': form.elements['mirror-x-axis'].checked,
    'mirror-y-axis': form.elements['mirror-y-axis'].checked,
    'pen-offset': { x: number(form, 'pen-offset.x'), y: number(form, 'pen-offset.y') },
  };
}

function configYAML(config) {
  // JSON is a valid YAML 1.2 document and avoids unsafe hand-built quoting of
  // arbitrary G-code prefix/suffix text. The Go side decodes it as YAML.
  return JSON.stringify(config, null, 2);
}

function updatePreview() {
  if (configPreview && configForm) configPreview.textContent = configYAML(buildConfig(configForm));
}

window.svgocodeWasmReady = () => {
  if (saveConfigButton) {
    saveConfigButton.disabled = false;
    saveConfigButton.textContent = 'Save configuration';
  }
  setConfigMessage('SVGOCODE WebAssembly is ready.');
};

if (configForm) {
  configForm.addEventListener('input', updatePreview);
  configForm.addEventListener('change', updatePreview);
  configForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!configForm.reportValidity()) return;
    if (typeof svgocodeSetConfig !== 'function') {
      setConfigMessage('WebAssembly is not ready yet.', 'error');
      return;
    }
    const name = configForm.elements.name.value.trim();
    const yaml = configYAML(buildConfig(configForm));
    configPreview.textContent = yaml;
    try {
      // The first argument is reserved for the converter's file collection.
      const response = JSON.parse(svgocodeSetConfig({}, name, yaml));
      if (response.status !== 'success') throw new Error(response.error || 'Unknown error');
      setConfigMessage(`Configuration “${name}” saved.`);
    } catch (error) {
      setConfigMessage(`Could not save configuration: ${error.message}`, 'error');
    }
  });
  document.querySelector('#reset-config')?.addEventListener('click', () => {
    configForm.reset();
    updatePreview();
    setConfigMessage('');
  });
  updatePreview();
}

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
  .catch((error) => setConfigMessage(`Could not start WebAssembly: ${error.message}`, 'error'));
