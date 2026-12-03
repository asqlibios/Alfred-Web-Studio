import { surfacePlan, cutoutMarkers } from '../../../master-template/core/source/surface-studio/model.mjs';
import { edges, findMaterial, gallery, materials, normalizeSelection, number, presets, products, shapes, textureThumb } from './catalog.mjs';
import { addOptions, at, rows } from './dom.mjs';
import { describeSelection, mountQuote } from './quote.mjs';
import { readSelection, saveSelection } from './state.mjs';

const thicknesses = [12, 20, 30, 40].map((item) => [item, number(item)]);

function drawPlan(item) {
  const plan = surfacePlan(item);
  const scale = Math.min(430 / plan.width, 235 / plan.height);
  const width = plan.width * scale;
  const height = plan.height * scale;
  const x = (540 - width) / 2;
  const y = (350 - height) / 2 + 6;
  const polygon = plan.points.map(([px, py]) => `${x + px * scale},${y + py * scale}`).join(' ');
  const holes = cutoutMarkers({ ...item, cutSink: item.cutSink || item.product === 'sink' }).map((hole) => {
    const caption = hole.type === 'sink' ? 'مغسلة' : 'موقد';
    return `<rect class="plan-hole" x="${x + (hole.x - hole.width / 2) * scale}" y="${y + (hole.y - hole.height / 2) * scale}" width="${hole.width * scale}" height="${hole.height * scale}" rx="3"><title>${caption}</title></rect>`;
  }).join('');
  at('plan-drawing').innerHTML = `<svg viewBox="0 0 540 350" role="img" aria-label="${shapes[item.shape]}، ${number(item.length)} في ${number(plan.height)} سنتيمتر">
    <defs><pattern id="plan-grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#e2d9cb"/></pattern><pattern id="plan-stone" patternUnits="objectBoundingBox" width="1" height="1"><image href="${textureThumb(item.material, 480)}" width="${width}" height="${height}" preserveAspectRatio="none"/></pattern></defs>
    <rect width="540" height="350" fill="url(#plan-grid)"/>
    <polygon points="${polygon}" fill="#ded0ba" stroke="#233c4a" stroke-width="2.5" stroke-linejoin="round"/>
    <polygon points="${polygon}" fill="url(#plan-stone)" opacity=".72"/>
    ${holes}
    <path d="M${x} ${y - 26}h${width} M${x} ${y - 33}v14 M${x + width} ${y - 33}v14 M${x - 22} ${y}v${height} M${x - 29} ${y}h14 M${x - 29} ${y + height}h14" fill="none" stroke="#385367" stroke-width="1.25"/>
    <text x="270" y="${y - 38}" text-anchor="middle">${number(item.length)} سم</text>
    <text x="${x - 27}" y="${y + height / 2}" text-anchor="end">${number(plan.height)}</text>
    </svg>`;
  at('plan-area').textContent = `${number(plan.area, 3)} م²`;
}

export function mountStudio(files) {
  const config = at('config-form');
  const planner = at('plan-form');
  const configInputs = config.elements;
  const planInputs = planner.elements;
  const stage = at('config-scene');
  const status = at('viewer-status');
  const tools = at('viewer-tools');
  let selection = readSelection();
  let viewer;
  let activeProduct;
  let previousAsset;
  let sceneKey;
  saveSelection(selection);

  addOptions(configInputs.product, Object.entries(products));
  addOptions(configInputs.material, materials.map((item) => [item.id, item.name]));
  for (const inputs of [configInputs, planInputs]) {
    addOptions(inputs.edge, Object.entries(edges));
    addOptions(inputs.thickness, thicknesses);
    inputs.namedItem('length').max = 500;
    inputs.depth.min = 30;
    inputs.depth.max = 160;
  }
  function refresh(activeField) {
    const item = selection;
    if (activeProduct !== item.product) {
      const entries = item.product === 'counter' ? Object.entries(shapes).filter(([key]) => key !== 'island') : [[item.shape, shapes[item.shape]]];
      planInputs.shape.replaceChildren();
      addOptions(planInputs.shape, entries);
      planInputs.shape.disabled = entries.length < 2;
      activeProduct = item.product;
    }
    const minLength = item.shape === 'u' ? item.depth * 2 + 10 : item.shape === 'l' ? item.depth + 10 : 45;
    configInputs.namedItem('length').min = planInputs.namedItem('length').min = minLength;
    for (const key of ['left', 'right']) {
      planInputs[key].min = item.depth + 10;
      planInputs[key].max = 400;
      planInputs[key].closest('label').hidden = key === 'left' ? !['l', 'u'].includes(item.shape) : item.shape !== 'u';
    }
    at('plan-legs').hidden = !['l', 'u'].includes(item.shape);
    planInputs.cutSink.disabled = item.product === 'sink';
    for (const inputs of [configInputs, planInputs]) {
      for (const [key, value] of Object.entries(item)) {
        const field = inputs.namedItem(key);
        if (!field || field === activeField) continue;
        if (field.type === 'checkbox') field.checked = key === 'cutSink' && item.product === 'sink' ? true : value;
        else field.value = value;
      }
    }
    const material = findMaterial(item.material);
    if (previousAsset !== item.material) {
      at('config-swatch').innerHTML = `<img width="62" height="49" alt="" src="${textureThumb(item.material)}"><span><strong>${material.name}</strong><small>${material.type} · ${material.pattern}</small></span>`;
      stage.style.setProperty('--selected-stone', `url("${textureThumb(item.material, 480)}")`);
      previousAsset = item.material;
    }
    drawPlan(item);
    const summary = at('selection-summary');
    summary.replaceChildren(rows(describeSelection(item)));
    const ref = gallery.find(({ id }) => id === item.reference);
    if (ref && files.includes(ref.image)) {
      const img = new Image();
      img.src = `private/${ref.image}`;
      img.alt = ref.title;
      img.className = 'quote-image';
      summary.append(img);
    }
    if (ref) {
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'text-link';
      remove.textContent = 'إزالة مرجع المعرض';
      remove.addEventListener('click', () => {
        selection = normalizeSelection({ ...selection, reference: '' });
        saveSelection(selection);
        refresh();
        at('current-summary-title').tabIndex = -1;
        at('current-summary-title').focus();
      });
      summary.append(remove);
    }
    const nextScene = JSON.stringify({ ...item, reference: '', install: false });
    if (viewer && sceneKey !== nextScene) {
      viewer.update(item);
      sceneKey = nextScene;
    }
  }
  function commit(field, keepFocus = false) {
    const { name, type, value, checked } = field;
    if (!name || (type === 'number' && keepFocus && !field.validity.valid)) return;
    const next = name === 'product' ? { ...selection, ...presets[value], product: value, cutSink: value === 'sink', cutHob: false }
      : { ...selection, [name]: type === 'checkbox' ? checked : value };
    selection = normalizeSelection(next);
    saveSelection(selection);
    at('quote-status').textContent = '';
    refresh(keepFocus ? field : undefined);
  }
  for (const form of [config, planner]) {
    form.addEventListener('submit', (event) => event.preventDefault());
    form.addEventListener('input', ({ target }) => { if (target.type === 'number') commit(target, true); });
    form.addEventListener('change', ({ target }) => commit(target));
  }
  function unavailable() {
    stage.dataset.state = 'unavailable';
    status.textContent = 'العرض ثلاثي الأبعاد غير متاح هنا. يمكنك الاستمرار باستخدام العينة والمخطط.';
    status.hidden = false;
    for (const button of tools.querySelectorAll('button')) button.disabled = true;
  }
  tools.addEventListener('click', (event) => {
    if (viewer) viewer.control(event.target.closest('[data-view]')?.dataset.view);
  });
  for (const button of tools.querySelectorAll('button')) button.disabled = true;
  mountQuote(() => describeSelection(selection));
  refresh();
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    import('./stone-view.mjs').then(({ mountConfigurator }) => {
      viewer = mountConfigurator(stage, unavailable);
      refresh();
      stage.dataset.state = 'ready';
      status.hidden = true;
      for (const button of tools.querySelectorAll('button')) button.disabled = false;
    }).catch(unavailable);
  }, { rootMargin: '200px' });
  observer.observe(stage);
}
