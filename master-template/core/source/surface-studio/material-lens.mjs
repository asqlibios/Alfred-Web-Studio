// Vanilla adaptation of Magic UI Lens, Copyright (c) Magic UI, MIT.
// License: ../../licenses/magic-ui.txt (relative to this module).

export function mountMaterialLens(root) {
  const toggle = root.querySelector('[data-lens-toggle]');
  const image = root.querySelector('img').cloneNode();
  image.alt = '';
  image.removeAttribute('style');
  const lens = document.createElement('div');
  lens.className = 'lens-overlay';
  lens.hidden = true;
  lens.setAttribute('aria-hidden', 'true');
  lens.append(image);
  root.append(lens);

  let point = { x: 50, y: 50 };
  function focusAt(x, y) {
    point = {
      x: Math.min(100, Math.max(0, x)),
      y: Math.min(100, Math.max(0, y)),
    };
    lens.style.setProperty('--lens-x', `${point.x}%`);
    lens.style.setProperty('--lens-y', `${point.y}%`);
  }
  function reveal(open) {
    toggle.setAttribute('aria-pressed', String(open));
    lens.hidden = !open;
    if (open) focusAt(50, 50);
  }
  function pointer(event) {
    if (lens.hidden || event.target.closest('button')) return;
    const rect = root.getBoundingClientRect();
    focusAt((event.clientX - rect.left) / rect.width * 100, (event.clientY - rect.top) / rect.height * 100);
  }
  toggle.addEventListener('click', () => reveal(lens.hidden));
  root.addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') pointer(event); });
  root.addEventListener('pointerdown', pointer);
  toggle.addEventListener('keydown', (event) => {
    if (lens.hidden) return;
    const step = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[event.key];
    if (step) {
      event.preventDefault();
      focusAt(point.x + step[0], point.y + step[1]);
    } else if (event.key === 'Escape') {
      reveal(false);
    }
  });
}
