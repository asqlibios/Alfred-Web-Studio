import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { at, reduced } from './dom.mjs';

gsap.registerPlugin(ScrollTrigger);

export function mountHero() {
  const art = at('hero-art');
  const track = at('hero-track');
  const host = at('hero-scene');
  const label = at('hero-stage');
  const mode = at('hero-mode');
  const status = at('hero-status');
  const header = document.querySelector('.header');
  let trigger;
  let scene;
  let loadingScene = false;
  let sceneUnavailable = false;
  let modelRequested = false;
  let video;
  let videoUnavailable = false;
  let progress = 0;
  let pointer = 0;
  let generation = 0;

  function seek() {
    if (!video || video.seeking || !Number.isFinite(video.duration) || modelRequested) return;
    const time = progress * Math.max(0, video.duration - 0.05);
    if (Math.abs(video.currentTime - time) >= 0.033) video.currentTime = time;
  }

  function startVideo() {
    if (video || videoUnavailable || !art.dataset.film) return;
    video = document.createElement('video');
    video.preload = 'auto';
    video.muted = true;
    video.playsInline = true;
    video.addEventListener('loadeddata', () => { art.classList.add('has-film'); seek(); });
    video.addEventListener('loadedmetadata', seek);
    video.addEventListener('seeked', seek);
    video.addEventListener('error', () => {
      videoUnavailable = true;
      art.classList.remove('has-film');
      video?.remove();
      video = undefined;
    });
    video.src = matchMedia('(max-width: 680px)').matches && art.dataset.mobileFilm
      ? art.dataset.mobileFilm : art.dataset.film;
    art.append(video);
  }

  function reflectModel() {
    const visible = modelRequested && Boolean(scene);
    mode.setAttribute('aria-pressed', String(visible));
    art.classList.toggle('show-model', visible);
  }

  function unavailable() {
    scene?.dispose();
    scene = undefined;
    sceneUnavailable = true;
    modelRequested = false;
    mode.disabled = true;
    art.classList.remove('is-webgl');
    reflectModel();
    status.textContent = 'العرض الثلاثي الأبعاد غير متاح. تبقى معاينة الخامة متاحة.';
  }

  function startScene() {
    if (scene || loadingScene || sceneUnavailable) return;
    const started = generation;
    loadingScene = true;
    if (modelRequested) status.textContent = 'جارٍ تجهيز العرض الثلاثي الأبعاد.';
    import('./stone-view.mjs').then(({ mountHeroScene }) => {
      if (generation !== started) return;
      loadingScene = false;
      scene = mountHeroScene(host, (event) => { event.preventDefault(); unavailable(); });
      art.classList.add('is-webgl');
      reflectModel();
      status.textContent = '';
      update(progress);
    }).catch(() => {
      if (generation !== started) return;
      loadingScene = false;
      unavailable();
    });
  }

  function update(next) {
    progress = next;
    art.style.setProperty('--stone-progress', progress.toFixed(3));
    if (!modelRequested && progress > 0.035) startVideo();
    if (modelRequested || progress > 0.5) startScene();
    const chapter = scene && progress >= 0.74 ? 'جزيرة مطبخ'
      : !modelRequested && art.classList.contains('has-film') && progress < 0.29 && progress > 0.08 ? 'عروق الخامة' : 'اللوح الحجري';
    if (label.textContent !== chapter) label.textContent = chapter;
    if (modelRequested || progress >= 0.74) scene?.draw(progress, pointer);
    seek();
  }

  function stop() {
    generation += 1;
    trigger?.kill();
    trigger = undefined;
    scene?.dispose();
    scene = undefined;
    loadingScene = false;
    if (video) {
      video.removeAttribute('src');
      video.load();
      video.remove();
      video = undefined;
    }
    modelRequested = false;
    reflectModel();
    mode.hidden = true;
    art.classList.remove('has-film', 'is-webgl');
    art.style.removeProperty('--stone-progress');
    label.textContent = 'اللوح الحجري';
    status.textContent = '';
  }

  function syncMotion() {
    if (reduced.matches) { stop(); return; }
    if (trigger) return;
    mode.hidden = false;
    trigger = ScrollTrigger.create({
      trigger: track,
      start: () => `top ${header.getBoundingClientRect().height}px`,
      end: 'bottom bottom',
      onUpdate: ({ progress: value }) => update(value),
    });
    update(trigger.progress);
  }

  mode.addEventListener('click', () => {
    modelRequested = !modelRequested;
    reflectModel();
    update(progress);
  });
  art.addEventListener('pointermove', (event) => {
    if (!scene || !modelRequested || event.pointerType !== 'mouse') return;
    const box = art.getBoundingClientRect();
    pointer = (event.clientX - box.left) / box.width - 0.5;
    scene.draw(progress, pointer);
  });
  art.addEventListener('pointerleave', () => {
    pointer = 0;
    if (modelRequested) scene?.draw(progress, pointer);
  });
  reduced.addEventListener('change', syncMotion);
  addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    reduced.removeEventListener('change', syncMotion);
    stop();
  });
  syncMotion();
}
