import EmblaCarousel from 'embla-carousel';
import { gallery, number } from './catalog.mjs';
import { at, reduced, wireDialog } from './dom.mjs';

function galleryImage(item, eager = false) {
  return `<img src="private/${item.image}" alt="${item.title}" loading="${eager ? 'eager' : 'lazy'}" decoding="async">`;
}
const missing = '<p class="empty">صور الإعلانات متاحة في حزمة المعاينة الخاصة.</p>';

export function homeGallery(files) {
  const items = gallery.filter((item) => files.includes(item.image)).slice(0, 3);
  at('home-gallery').innerHTML = items.length ? items.map((item) => `<a href="portfolio.html?ref=${item.id}">${galleryImage(item)}<span>${item.title} <b aria-hidden="true">↖</b></span></a>`).join('') : missing;
}

export function mountGallery(files) {
  const items = gallery.filter((item) => files.includes(item.image));
  const filters = at('gallery-filters');
  const track = at('gallery-track');
  const viewport = at('gallery-viewport');
  const dialog = at('gallery-dialog');
  const previous = at('gallery-prev');
  const next = at('gallery-next');
  const status = at('gallery-status');
  const categories = ['الكل', ...new Set(gallery.map((item) => item.category))];
  let slider;
  wireDialog(dialog);
  filters.innerHTML = categories.map((category, index) => `<button type="button" data-category="${index}" aria-pressed="${index === 0}">${category}</button>`).join('');
  function updateButtons() {
    previous.disabled = !slider?.canScrollPrev();
    next.disabled = !slider?.canScrollNext();
  }
  function render(index) {
    const subset = index === 0 ? items : items.filter((item) => item.category === categories[index]);
    slider?.destroy();
    slider = undefined;
    track.innerHTML = subset.length ? subset.map((item, index) => `<article class="gallery-tile"><button type="button" data-project="${item.id}">${galleryImage(item, index < 3)}<span><small>${item.category}</small><strong>${item.title}</strong></span><b aria-hidden="true">↖</b></button></article>`).join('') : missing;
    if (subset.length) {
      slider = EmblaCarousel(viewport, { direction: 'rtl', align: 'start', containScroll: 'trimSnaps', breakpoints: { '(prefers-reduced-motion: reduce)': { duration: 0 } } });
      slider.on('select', updateButtons);
      slider.on('reInit', updateButtons);
    }
    updateButtons();
    status.textContent = subset.length ? `${number(subset.length)} صور مرجعية` : 'لا توجد صور متاحة في هذا التصنيف.';
    for (const option of filters.querySelectorAll('button')) option.setAttribute('aria-pressed', String(Number(option.dataset.category) === index));
  }
  function open(item) {
    at('gallery-dialog-title').textContent = item.title;
    at('gallery-detail').innerHTML = `${galleryImage(item, true)}<p>${item.description}</p><p class="note">صورة مرجعية منشورة في إعلان المصنع.</p><a href="studio.html?ref=${item.id}#quote" class="button">أريد تصميمًا مشابهًا <span aria-hidden="true">↖</span></a>`;
    dialog.showModal();
  }
  previous.addEventListener('click', () => slider?.scrollPrev(reduced.matches));
  next.addEventListener('click', () => slider?.scrollNext(reduced.matches));
  filters.addEventListener('click', (event) => {
    const option = event.target.closest('[data-category]');
    if (option) render(Number(option.dataset.category));
  });
  track.addEventListener('click', (event) => {
    const id = event.target.closest('[data-project]')?.dataset.project;
    const item = items.find((entry) => entry.id === id);
    if (item) open(item);
  });
  render(0);
  const initial = items.find((item) => item.id === new URLSearchParams(location.search).get('ref'));
  if (initial) open(initial);
}
