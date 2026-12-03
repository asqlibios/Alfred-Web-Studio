import { gallery, normalizeSelection, presets } from './catalog.mjs';

const storageKey = 'samdan-surface-v1';
export function readSelection() {
  let saved = {};
  try { saved = JSON.parse(sessionStorage.getItem(storageKey)) ?? {}; } catch { /* The preview also works without storage. */ }
  const params = new URLSearchParams(location.search);
  const reference = gallery.find((item) => item.id === params.get('ref'));
  if (reference) saved = { ...saved, ...presets[reference.product], product: reference.product, cutSink: reference.product === 'sink', cutHob: false, reference: reference.id };
  if (params.has('material')) saved = { ...saved, material: params.get('material') };
  if (params.has('ref') || params.has('material')) {
    params.delete('ref');
    params.delete('material');
    history.replaceState(null, '', `${location.pathname}${params.size ? '?' + params : ''}${location.hash}`);
  }
  return normalizeSelection(saved);
}

export function saveSelection(value) {
  try { sessionStorage.setItem(storageKey, JSON.stringify(value)); } catch { /* State stays usable in this page. */ }
}
