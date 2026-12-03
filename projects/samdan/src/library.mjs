import { materials, number, texture, textureThumb } from './catalog.mjs';
import { addOptions, at, reduced } from './dom.mjs';
import { mountMaterialLens } from '../../../master-template/core/source/surface-studio/material-lens.mjs';

export function mountLibrary() {
  const form = at('material-filters');
  const picker = at('swatches');
  const detail = at('material-view');
  const compare = at('compare-list');
  const status = at('compare-status');
  const clear = at('clear-compare');
  const selected = new Set();
  let active = materials.find((item) => item.id === new URLSearchParams(location.search).get('material')) ?? materials[0];
  let matches = materials;
  for (const key of ['type', 'color', 'pattern']) {
    const values = [...new Set(materials.map((item) => item[key]))];
    addOptions(form.elements[key], values.map((value) => [value, value]));
  }

  function showComparison(announce = true) {
    compare.innerHTML = materials.filter((item) => selected.has(item.id)).map((item) => `
      <article><img src="${textureThumb(item.id, 480)}" alt="عينة ${item.name}" loading="lazy" decoding="async">
      <div><h3>${item.name}</h3><p>${item.type} · ${item.color} · ${item.pattern} · ${item.finish}</p>
      <button type="button" class="text-link" data-remove="${item.id}" aria-label="أزل ${item.name} من المقارنة">إزالة</button></div></article>`).join('');
    clear.hidden = selected.size === 0;
    if (announce) status.textContent = selected.size < 2 ? 'اختر من عينتين إلى ثلاث عينات للمقارنة.' : `تتم مقارنة ${number(selected.size)} عينات.`;
  }
  function renderDetail(animate = false) {
    if (!active) {
      detail.innerHTML = '<div class="empty"><h2>ما لقينا خامة مطابقة</h2><p>جرّب كلمة أقصر أو امسح عوامل التصفية.</p><button type="button" class="button outline" data-reset>مسح عوامل التصفية</button></div>';
      return;
    }
    const item = active;
    const added = selected.has(item.id);
    detail.innerHTML = `<div class="material-photo"><img src="${texture(item.id)}" alt="عينة ${item.name}"><button type="button" class="lens-toggle" data-lens-toggle aria-pressed="false" aria-label="عدسة تكبير الخامة">عدسة التكبير <span aria-hidden="true">+</span></button></div>
      <div class="material-meta"><div><p class="eyebrow"><span></span> ${item.type} · ${item.finish}</p><h2>${item.name}</h2><p>${item.description}</p></div>
      <div class="actions"><a class="button" href="studio.html?material=${item.id}#configurator">جرّب على سطحك <span aria-hidden="true">↖</span></a>
      <button class="button outline" type="button" data-toggle aria-pressed="${added}">${added ? 'أزل من المقارنة' : 'أضف للمقارنة'}</button></div></div>`;
    mountMaterialLens(detail.querySelector('.material-photo'));
    if (animate && !reduced.matches) {
      detail.querySelector('.material-photo img').animate([{ clipPath: 'inset(0 100% 0 0)', transform: 'scale(1.08)' }, { clipPath: 'inset(0)', transform: 'scale(1)' }], { duration: 420, easing: 'cubic-bezier(.2,.65,.2,1)' });
    }
  }
  function updateResults() {
    const fields = new FormData(form);
    const normalize = (value) => value.toLowerCase().replace(/[أإآ]/g, 'ا').replace(/[\u064b-\u065f\u0640]/g, '');
    const query = normalize(String(fields.get('query')).trim());
    matches = materials.filter((item) => ['type', 'color', 'pattern'].every((key) => !fields.get(key) || fields.get(key) === item[key]) &&
      normalize([item.name, item.type, item.color, item.pattern, item.description].join(' ')).includes(query));
    if (!matches.includes(active)) active = matches[0];
    at('material-count').textContent = `${number(matches.length)} من ${number(materials.length)} عينات توضيحية`;
    picker.innerHTML = matches.map((item) => `<button type="button" data-material="${item.id}" aria-pressed="${active === item}">
      <img src="${textureThumb(item.id)}" alt="" width="72" height="64" loading="lazy" decoding="async"><span><strong>${item.name}</strong><small>${item.type}</small></span></button>`).join('');
    renderDetail();
  }
  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', updateResults);
  picker.addEventListener('click', (event) => {
    const button = event.target.closest('[data-material]');
    if (!button) return;
    active = materials.find((item) => item.id === button.dataset.material);
    for (const option of picker.querySelectorAll('[data-material]')) option.setAttribute('aria-pressed', String(option === button));
    renderDetail(true);
  });
  detail.addEventListener('click', (event) => {
    if (event.target.closest('[data-reset]')) { form.reset(); updateResults(); form.elements.query.focus(); }
    const button = event.target.closest('[data-toggle]');
    if (!button || !active) return;
    if (selected.has(active.id)) selected.delete(active.id);
    else if (selected.size < 3) selected.add(active.id);
    else { status.textContent = 'المقارنة تتسع لثلاث عينات. أزل واحدة لإضافة عينة أخرى.'; return; }
    const added = selected.has(active.id);
    button.setAttribute('aria-pressed', String(added));
    button.textContent = added ? 'أزل من المقارنة' : 'أضف للمقارنة';
    showComparison();
  });
  compare.addEventListener('click', (event) => {
    const button = event.target.closest('[data-remove]');
    if (!button) return;
    selected.delete(button.dataset.remove);
    showComparison();
    renderDetail();
    (compare.querySelector('[data-remove]') ?? detail.querySelector('[data-toggle]'))?.focus();
  });
  clear.addEventListener('click', () => {
    selected.clear();
    showComparison();
    renderDetail();
    (detail.querySelector('[data-toggle]') ?? form.elements.query).focus();
  });
  updateResults();
}
