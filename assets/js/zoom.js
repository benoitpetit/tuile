/** Zoom partagé par les aperçus stats/charts (même plage que le configurateur). */
export function createZoom({ images = [], labels = [], label, min = 1, max = 3, step = .25, buttons = [] }) {
  const outputs = [...(Array.isArray(labels) ? labels : []), ...(label ? [label] : [])];
  let zoom = 1;

  function apply() {
    for (const img of images) {
      if (img) {
        img.style.transform = `scale(${zoom})`;
        img.style.transformOrigin = 'center';
      }
    }
    for (const output of outputs) {
      if (output) output.textContent = Math.round(zoom * 100) + '%';
    }
    for (const btn of buttons) {
      btn.disabled = btn.dataset.zoom === 'out' ? zoom <= min : zoom >= max;
    }
  }

  for (const btn of buttons) {
    btn.addEventListener('click', () => {
      const delta = btn.dataset.zoom === 'in' ? step : -step;
      zoom = Math.min(max, Math.max(min, Math.round((zoom + delta) * 100) / 100));
      apply();
    });
  }

  apply();
  return { apply, get value() { return zoom; } };
}
