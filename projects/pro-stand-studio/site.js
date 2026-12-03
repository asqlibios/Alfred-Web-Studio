(() => {
  const hero = document.querySelector('.nv-hero');
  if (!hero) return;
  const track = hero.closest('.nv-hero-track');
  const host = hero.querySelector('.nv-webgl');
  const fallback = hero.querySelector('.nv-stage-fallback img');
  const film = hero.querySelector('.nv-cinema-film');
  const range = hero.querySelector('#film-scrub');
  const scale = hero.querySelector('.scene-progress');
  const buttons = [...hero.querySelectorAll('[data-hero-view]')];
  const desktop = matchMedia('(min-width:751px) and (min-height:560px)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const motionReady = () => !reduced.matches && !navigator.connection?.saveData;
  let engine, engineScript, pending = false, current = -1, scrollProgress = 0;
  let manualPlayback = false, manualSelection = false, seekFraction = 0, visible = true, failed = false;
  let displayedProgress = -1, displayedModel = -1, appliedProgress = -1;
  const names = ['MODEL','SECTION','CAMERA'];
  const labels = ['مجسّم مستوحى من الجناح','مقطع يوضّح طبقات الجناح','لقطة سينمائية مولّدة'];
  const snapshots = ['assets/pro-model.webp','assets/pro-section.webp'];

  function phase(index) {
    current = index;
    hero.dataset.view = index;
    hero.querySelector('.nv-view-code').textContent = names[index] || 'SOURCE';
    hero.querySelector('.nv-hud-title > span:first-child').textContent = labels[index] || 'التصميم المنشور';
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
    if (hero.dataset.renderer !== 'webgl') {
      if (snapshots[index] && fallback.getAttribute('src') !== snapshots[index]) fallback.src = snapshots[index];
      hero.style.setProperty('--nv-reveal', index === -1 || index === 2 ? '1' : '0');
      hero.style.setProperty('--nv-film-resolution', index === 2 ? '1' : '0');
    }
    range.disabled = !Number.isFinite(film.duration) || index !== 2;
  }

  function loadFilm() {
    if (!film.hasAttribute('src')) {
      film.preload = 'auto';
      film.src = hero.dataset.film;
    }
  }

  function seek() {
    if (!Number.isFinite(film.duration) || manualPlayback || film.seeking || !visible) return;
    const time = Math.min(film.duration - .05, film.duration * seekFraction);
    if (Math.abs(film.currentTime - time) > .06) film.currentTime = time;
  }

  function onProgress(model, progress) {
    if (displayedProgress !== progress) {
      displayedProgress = progress;
      scale.style.setProperty('--scene-progress', String(progress));
      hero.style.setProperty('--shot', String(progress));
    }
    if (displayedModel !== model) {
      displayedModel = model;
      hero.style.setProperty('--nv-position', model * 90 + '%');
    }
    if (!visible || !desktop.matches || manualSelection || appliedProgress === progress) return;
    appliedProgress = progress;
    if (progress > .30) loadFilm();
    scrollProgress = progress;
    seekFraction = Math.max(0, Math.min(1, (progress - .65) / .35));
    seek();
    range.value = String(Math.round(seekFraction * 100));
  }

  film.addEventListener('loadeddata', () => {
    film.classList.add('nv-film-ready');
    phase(current);
    seek();
  });
  film.addEventListener('seeked', seek);
  film.addEventListener('timeupdate', () => {
    if (manualPlayback && Number.isFinite(film.duration)) range.value = String(Math.round(film.currentTime / film.duration * 100));
  });
  film.addEventListener('ended', () => { manualPlayback = false; });
  film.addEventListener('error', () => {
    range.disabled = true;
    film.classList.remove('nv-film-ready');
  });

  async function configure(explicit = false) {
    if (engine || pending || failed || !motionReady() || (!desktop.matches && !explicit)) return;
    pending = true;
    try {
      engineScript ||= new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'vendor/hero-engine.js';
        script.onload = () => resolve(window.NVHeroEngine);
        script.onerror = reject;
        document.head.append(script);
      });
      const lib = await engineScript;
      if (!motionReady() || (!desktop.matches && !explicit)) return;
      if (desktop.matches) track.classList.add('nv-scroll-scene');
      hero.dataset.renderer = 'webgl';
      engine = lib.mount({host,hero,track,stage:manualSelection && current >= 0 ? current : null,scrollDriven:desktop.matches,
        onStage:phase,onProgress,onLost(){
          failed = true;
          stopEngine();
        }
      });
    } catch {
      failed = true;
      stopEngine();
    } finally {
      pending = false;
    }
  }

  function stopEngine() {
    if (engine) { engine.destroy(); engine = null; }
    track.classList.remove('nv-scroll-scene');
    hero.dataset.renderer = 'still';
    phase(current);
  }

  function select(index) {
    manualSelection = true;
    manualPlayback = false;
    film.pause();
    phase(index);
    if (engine) engine.select(index);
    else if (index !== 2) configure(true);
    if (index === 2) {
      loadFilm();
      seekFraction = 0;
      if (film.readyState >= 2) film.currentTime = 0;
      manualPlayback = true;
      film.play().catch(() => { manualPlayback = false; seek(); });
    }
  }

  buttons.forEach((button, index) => {
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const next = {ArrowLeft:(index+1)%3,ArrowRight:(index+2)%3,Home:0,End:2}[event.key];
      if (next === undefined) return;
      event.preventDefault();buttons[next].focus();select(next);
    });
  });
  range.addEventListener('input', () => {
    if (range.disabled) return;
    manualSelection = true;
    manualPlayback = false;film.pause();
    seekFraction = Number(range.value) / 100;
    seek();
  });

  let manualY = 0;
  hero.addEventListener('click', event => {
    if (event.target.closest('[data-hero-view],#film-scrub')) manualY = scrollY;
  });
  range.addEventListener('pointerdown', () => { manualY = scrollY; });
  range.addEventListener('keydown', () => { manualY = scrollY; });
  window.addEventListener('scroll', () => {
    if (manualSelection && desktop.matches && Math.abs(scrollY - manualY) > 32) {
      manualSelection = false;manualPlayback = false;film.pause();
      appliedProgress = -1;
      seekFraction = Math.max(0, Math.min(1, (scrollProgress - .65) / .35));
    }
    startForScroll();
  }, {passive:true});
  function startForScroll() {
    if (engine || pending || failed || !desktop.matches || !motionReady()) return;
    const box = track.getBoundingClientRect();
    if (box.top < -8 && box.bottom > innerHeight * .36) configure();
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (!visible) { film.pause();manualPlayback = false; }
    else {startForScroll();seek();}
  }).observe(hero);
  for (const media of [desktop,reduced]) media.addEventListener('change', () => {
    stopEngine();
    if (desktop.matches && motionReady()) track.classList.add('nv-scroll-scene');
    startForScroll();
  });
  phase(-1);
  if (desktop.matches && motionReady()) track.classList.add('nv-scroll-scene');
  startForScroll();
})();

