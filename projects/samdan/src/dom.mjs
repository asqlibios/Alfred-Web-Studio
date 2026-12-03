export const at = (id) => document.getElementById(id);
export const reduced = matchMedia('(prefers-reduced-motion: reduce)');
export const choice = (label, value) => new Option(label, value);
export function addOptions(select, entries) {
  select.append(...entries.map(([value, label]) => choice(label, value)));
}
export function wireDialog(dialog) {
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  });
}
export function rows(entries) {
  const list = document.createElement('dl');
  for (const [key, value] of entries) {
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = key;
    description.textContent = value;
    list.append(term, description);
  }
  return list;
}
