import { materials, texture } from './catalog.mjs';
import { at } from './dom.mjs';

const readMedia = () => fetch('media-manifest.json')
  .then((response) => response.ok ? response.json() : [])
  .catch(() => []);

switch (document.body.dataset.page) {
  case 'index':
    at('home-materials').innerHTML = [materials[0], materials[2], materials[1]].map((item) => `
      <a href="materials.html?material=${item.id}"><img src="${texture(item.id)}" alt="" loading="lazy"><span><small>${item.type}</small><strong>${item.name}</strong></span><b aria-hidden="true">↖</b></a>`).join('');
    readMedia().then((files) => {
      import('./gallery.mjs').then(({ homeGallery }) => homeGallery(files));
      import('./stone-view.mjs').then(({ mountHero }) => mountHero(files)).catch(() => {});
    });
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
