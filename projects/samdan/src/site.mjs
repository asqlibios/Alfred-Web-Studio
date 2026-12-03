import { materials, textureThumb } from './catalog.mjs';
import { at, reduced } from './dom.mjs';

const header = document.querySelector('.header');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--header-height', `${header.getBoundingClientRect().height}px`);
}).observe(header);

const readMedia = () => fetch('media-manifest.json')
  .then((response) => response.ok ? response.json() : [])
  .catch(() => []);

switch (document.body.dataset.page) {
  case 'index':
    at('home-materials').innerHTML = [materials[0], materials[2], materials[1]].map((item) => `
      <a href="materials.html?material=${item.id}"><img src="${textureThumb(item.id, 480)}" alt="" loading="lazy" decoding="async"><span><small>${item.type}</small><strong>${item.name}</strong></span><b aria-hidden="true">↖</b></a>`).join('');
    readMedia().then((files) => {
      import('./gallery.mjs').then(({ homeGallery }) => homeGallery(files));
    });
    function loadHero() {
      if (reduced.matches) return;
      reduced.removeEventListener('change', loadHero);
      import('./hero.mjs').then(({ mountHero }) => mountHero()).catch(() => {});
    }
    reduced.addEventListener('change', loadHero);
    loadHero();
    break;
  case 'materials':
    import('./library.mjs').then(({ mountLibrary }) => mountLibrary());
    break;
  case 'studio':
    readMedia().then((files) => import('./studio.mjs').then(({ mountStudio }) => mountStudio(files)));
    break;
  case 'photo':
    import('./quote.mjs').then(({ mountPhotoQuote }) => mountPhotoQuote());
    break;
  case 'portfolio':
    readMedia().then((files) => import('./gallery.mjs').then(({ mountGallery }) => mountGallery(files)));
    break;
}
