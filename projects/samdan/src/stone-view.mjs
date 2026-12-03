import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildSurface, mountStoneScene, slabGeometry } from '../../../master-template/core/source/surface-studio/scene.mjs';
import { surfacePlan } from '../../../master-template/core/source/surface-studio/model.mjs';
import { at, reduced } from './dom.mjs';
import { findMaterial, texture } from './catalog.mjs';

gsap.registerPlugin(ScrollTrigger);

function loadStone(renderer, materialId, stone) {
  let previous;
  let disposed = false;
  const asset = findMaterial(materialId);
  stone.color.set(asset.colorHex);
  stone.roughness = asset.finish === 'مصقول' ? 0.32 : asset.finish === 'مطفي' ? 0.73 : 0.52;
  stone.map = null;
  stone.bumpMap = null;
  stone.needsUpdate = true;
  const loader = new THREE.TextureLoader();
  loader.load(texture(asset.id), (map) => {
    if (disposed) { map.dispose(); return; }
    previous = map;
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 4;
    stone.map = map;
    stone.bumpMap = map;
    stone.bumpScale = 0.014;
    stone.color.set(0xffffff);
    stone.needsUpdate = true;
    renderer.render();
  }, undefined, () => renderer.render());
  return () => { disposed = true; previous?.dispose(); };
}

const disposeGeometry = (group) => group.traverse((node) => node.geometry?.dispose());

export function mountConfigurator(host, unavailable) {
  let scene;
  function lost(event) {
    event.preventDefault();
    cleanup();
    unavailable();
  }
  scene = mountStoneScene(host, { interactive: true, onLost: lost });
  const stone = new THREE.MeshStandardMaterial({ roughness: 0.55 });
  const cabinet = new THREE.MeshStandardMaterial({ color: 0x463a31, roughness: 0.84 });
  const basin = new THREE.MeshStandardMaterial({ color: 0x35363a, roughness: 0.53 });
  let clearTexture;
  let current;
  let target;
  let distance;
  function cleanup() {
    clearTexture?.();
    disposeGeometry(scene.model);
    for (const material of [stone, cabinet, basin]) material.dispose();
    scene.dispose();
  }
  addEventListener('pagehide', (event) => { if (!event.persisted && host.dataset.state === 'ready') cleanup(); });
  return {
    update(item) {
      if (host.dataset.state === 'unavailable') return;
      if (current?.material !== item.material) {
        clearTexture?.();
        clearTexture = loadStone(scene, item.material, stone);
      }
      const hasChanged = ['product', 'length', 'depth', 'left', 'right', 'shape', 'thickness', 'edge', 'cutSink', 'cutHob'].some((key) => current?.[key] !== item[key]);
      if (hasChanged) {
        disposeGeometry(scene.model);
        buildSurface(scene.model, item, stone, cabinet, basin);
        const plan = surfacePlan(item);
        distance = Math.max(2.35, Math.hypot(plan.width, plan.height) / 100 * 1.28);
        distance *= Math.max(1, host.clientHeight / Math.max(1, host.clientWidth));
        target = new THREE.Vector3(0, 0.5, 0);
        if (!current || ['product', 'length', 'depth', 'left', 'right', 'shape'].some((key) => current[key] !== item[key])) scene.center(target, distance);
      }
      current = { ...item };
      scene.render();
    },
    control(action) {
      if (host.dataset.state !== 'ready') return;
      if (action === 'left') scene.rotate(-0.34);
      if (action === 'right') scene.rotate(0.34);
      if (action === 'in') scene.zoom(0.83);
      if (action === 'out') scene.zoom(1.2);
      if (action === 'reset') scene.center(target, distance);
    },
  };
}

export function mountHero(files) {
  const art = at('hero-art');
  const track = at('hero-track');
  const host = at('hero-scene');
  const label = at('hero-stage');
  const mode = at('hero-mode');
  const chapter = ['عروق الخامة', 'اللوح الحجري', 'جزيرة مطبخ'];
  if (files.includes('higgsfield-poster.webp')) {
    art.style.setProperty('--hero-poster', 'url("private/higgsfield-poster.webp")');
    art.classList.add('has-poster');
  }
  const video = files.includes('higgsfield-hero.mp4') ? document.createElement('video') : null;
  if (video && !reduced.matches) {
    video.src = 'private/higgsfield-hero.mp4';
    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    art.append(video);
    video.addEventListener('loadedmetadata', () => {
      art.classList.add('has-film');
      mode.hidden = !scene;
      update(stage.progress);
    });
    video.addEventListener('error', () => { art.classList.remove('has-film'); mode.hidden = true; video.remove(); });
  }
  if (reduced.matches) return;
  let trigger;
  let scene;
  let cleanup = () => {};
  let pointer = 0;
  try {
    scene = mountStoneScene(host, { onLost(event) {
      event.preventDefault();
      cleanup();
      art.classList.remove('is-webgl');
      mode.hidden = true;
    } });
  } catch { /* Keep the still composition and film if available. */ }
  const stage = { progress: 0 };
  if (scene) {
    const stone = new THREE.MeshStandardMaterial({ color: 0xc8b39c, roughness: 0.58 });
    const shadowStone = new THREE.MeshStandardMaterial({ color: 0x807165, roughness: 0.73 });
    const cabinet = new THREE.MeshStandardMaterial({ color: 0x332b26, roughness: 0.9 });
    const clearMap = loadStone(scene, 'ivory-vein', stone);
    const panels = new THREE.Group();
    const island = new THREE.Group();
    const panelPlan = surfacePlan({ length: 132, depth: 221 });
    const panelGeo = slabGeometry(panelPlan, 0.055, 'bevel');
    for (let index = 0; index < 3; index += 1) {
      const panel = new THREE.Mesh(panelGeo, index === 1 ? stone : shadowStone);
      panel.rotation.x = Math.PI / 2;
      panel.position.set((index - 1) * 0.6, (index - 1) * 0.11, -Math.abs(index - 1) * 0.32);
      panels.add(panel);
    }
    panels.rotation.y = -0.44;
    buildSurface(island, { shape: 'island', product: 'island', length: 255, depth: 94, thickness: 40, edge: 'bevel' }, stone, cabinet, cabinet);
    island.position.y = -0.8;
    island.rotation.y = -0.40;
    scene.model.add(panels, island);
    art.classList.add('is-webgl');
    const draw = () => {
      const progress = stage.progress;
      const approach = Math.min(1, progress / 0.61);
      const reveal = THREE.MathUtils.smoothstep(approach, 0, 1);
      panels.visible = progress < 0.74;
      island.visible = progress >= 0.74;
      if (panels.visible) {
        panels.rotation.y = -0.44 + pointer * 0.11;
        // Start close enough to see veins while retaining the slab silhouette above the fold.
        scene.camera.position.set(0.46 + reveal * 1.21, 0.52 - reveal * 0.16, 3.62 + reveal * 2.17);
        scene.camera.lookAt(0.02, 0.10, 0);
      } else {
        const final = (progress - 0.74) / 0.26;
        scene.camera.position.set(3.27 - final * 0.65, 2.24 + final * 0.26, 4.31 + final * 0.3);
        scene.camera.lookAt(0, -0.22, 0);
      }
      scene.render();
    };
    cleanup = () => {
      scene.dispose();
      clearMap();
      disposeGeometry(panels);
      disposeGeometry(island);
      for (const material of [stone, shadowStone, cabinet]) material.dispose();
      scene = null;
    };
    art.addEventListener('pointermove', (event) => {
      if (!scene || event.pointerType !== 'mouse') return;
      const box = art.getBoundingClientRect();
      pointer = (event.clientX - box.left) / box.width - 0.5;
      draw();
    });
    art.addEventListener('pointerleave', () => { pointer = 0; if (scene) draw(); });
    stage.draw = draw;
    draw();
  }
  function update(progress) {
    stage.progress = progress;
    label.textContent = progress < 0.08 || (progress >= 0.29 && progress < 0.74) ? chapter[1] : progress < 0.29 ? chapter[0] : chapter[2];
    art.style.setProperty('--stone-progress', progress.toFixed(3));
    if (scene) stage.draw();
    if (video && Number.isFinite(video.duration) && video.duration > 0) video.currentTime = progress * (video.duration - 0.03);
  }
  mode.addEventListener('click', () => {
    const enable = mode.getAttribute('aria-pressed') === 'false';
    mode.setAttribute('aria-pressed', String(enable));
    art.classList.toggle('show-model', enable);
  });
  trigger = ScrollTrigger.create({ trigger: track, start: 'top top', end: 'bottom bottom', onUpdate: ({ progress }) => update(progress) });
  update(trigger.progress);
  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    trigger.kill();
    if (scene) cleanup();
    art.classList.remove('is-webgl', 'has-film');
    video?.remove();
    mode.hidden = true;
    label.textContent = chapter[1];
  });
  addEventListener('pagehide', (event) => {
    if (event.persisted) return;
    trigger.kill();
    if (scene) cleanup();
  });
}
