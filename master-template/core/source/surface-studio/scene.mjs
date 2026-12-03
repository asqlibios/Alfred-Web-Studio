import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { cutoutMarkers, surfacePlan } from './model.mjs';

export function mountStoneScene(host, { interactive = false, onLost = () => {} } = {}) {
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 55);
  const model = new THREE.Group();
  scene.add(model, new THREE.HemisphereLight(0xfff8ef, 0x756d65, 2.4));
  const key = new THREE.DirectionalLight(0xffe6c5, 3.0);
  key.position.set(-2, 6, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xc4d8ff, 1.65);
  fill.position.set(4, 2, -3);
  scene.add(fill);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.93;
  renderer.domElement.setAttribute('aria-hidden', 'true');
  host.append(renderer.domElement);

  const controls = interactive ? new OrbitControls(camera, renderer.domElement) : null;
  if (controls) {
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.touches.ONE = null;
    controls.touches.TWO = null;
    controls.mouseButtons.MIDDLE = null;
    controls.mouseButtons.RIGHT = null;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.53;
    queueMicrotask(() => { renderer.domElement.style.touchAction = 'pan-y'; });
    let touch;
    renderer.domElement.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'touch') touch = event.clientX;
    });
    renderer.domElement.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'touch' || touch === undefined) return;
      rotate((touch - event.clientX) * 0.012);
      touch = event.clientX;
    });
    for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
      renderer.domElement.addEventListener(type, () => { touch = undefined; });
    }
  }

  let frame = 0;
  let disposed = false;
  function render() {
    if (frame || disposed) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      renderer.render(scene, camera);
    });
  }
  function resize() {
    if (!host.clientWidth || !host.clientHeight) return;
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(host.clientWidth, host.clientHeight, false);
    render();
  }
  const observer = new ResizeObserver(resize);
  observer.observe(host);
  controls?.addEventListener('change', render);
  renderer.domElement.addEventListener('webglcontextlost', onLost);
  function center(target, distance) {
    camera.position.set(distance * 0.69, target.y + distance * 0.51, distance * 0.78);
    camera.lookAt(target);
    if (controls) {
      controls.target.copy(target);
      controls.update();
    }
    render();
  }
  function rotate(radians) {
    const offset = camera.position.clone().sub(controls.target);
    offset.applyAxisAngle(new THREE.Vector3(0, 1, 0), radians);
    camera.position.copy(controls.target).add(offset);
    controls.update();
    render();
  }
  function zoom(factor) {
    const offset = camera.position.clone().sub(controls.target);
    offset.setLength(THREE.MathUtils.clamp(offset.length() * factor, 0.65, 22));
    camera.position.copy(controls.target).add(offset);
    controls.update();
    render();
  }
  function dispose() {
    disposed = true;
    cancelAnimationFrame(frame);
    observer.disconnect();
    controls?.dispose();
    renderer.domElement.removeEventListener('webglcontextlost', onLost);
    renderer.dispose();
    renderer.domElement.remove();
  }
  resize();
  return { model, camera, scene, render, center, rotate, zoom, dispose };
}

export function slabGeometry(plan, thickness, edge, holes = []) {
  const shape = new THREE.Shape();
  plan.points.forEach(([x, y], index) => {
    shape[index ? 'lineTo' : 'moveTo']((x - plan.width / 2) / 100, (y - plan.height / 2) / 100);
  });
  shape.closePath();
  for (const cutout of holes) {
    const path = new THREE.Path();
    const [cx, cy] = [(cutout.x - plan.width / 2) / 100, (cutout.y - plan.height / 2) / 100];
    const [w, h] = [cutout.width / 200, cutout.height / 200];
    path.moveTo(cx - w, cy - h);
    path.lineTo(cx - w, cy + h);
    path.lineTo(cx + w, cy + h);
    path.lineTo(cx + w, cy - h);
    path.closePath();
    shape.holes.push(path);
  }
  const bevel = edge === 'square' ? 0 : Math.min(thickness * 0.29, 0.018);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: thickness - bevel * 2,
    bevelEnabled: bevel > 0,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: edge === 'round' ? 5 : 1,
    steps: 1,
  });
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let index = 0; index < uv.count; index += 1) {
    const x = position.getX(index) * 100 / plan.width + 0.5;
    const y = position.getY(index) * 100 / plan.height + 0.5;
    uv.setXY(index, x + position.getZ(index) * 0.65, y + position.getZ(index) * 0.65);
  }
  geometry.rotateX(-Math.PI / 2);
  return geometry;
}

export function buildSurface(group, options, stone, cabinet, basin) {
  group.clear();
  const plan = surfacePlan(options);
  const top = options.product === 'sink' ? 0.84 : 0.91;
  const thickness = options.thickness / 1000;
  const holes = cutoutMarkers({ ...options, cutSink: options.cutSink || options.product === 'sink' });
  const slab = new THREE.Mesh(slabGeometry(plan, thickness, options.edge, holes), stone);
  slab.position.y = top;
  group.add(slab);

  function box(width, height, depth, x, y, z, material) {
    const object = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    object.position.set(x, y, z);
    group.add(object);
  }
  const length = options.length / 100;
  const depth = options.depth / 100;
  const centerZ = (plan.height - options.depth) / 200;
  box(length * 0.88, top - 0.09, depth * 0.77, 0, (top + 0.09) / 2, centerZ, cabinet);
  if (options.shape === 'l' || options.shape === 'u') {
    const leg = (value, side) => {
      const extent = (Math.max(value, options.depth) - options.depth) / 100;
      box(depth * 0.77, top - 0.09, extent, side * (length - depth) / 2, (top + 0.09) / 2, centerZ - (depth + extent) / 2, cabinet);
    };
    leg(options.left, -1);
    if (options.shape === 'u') leg(options.right, 1);
  }
  if (options.product === 'island') {
    const panel = new THREE.Mesh(slabGeometry(surfacePlan({ length: top * 100, depth: options.depth }), thickness, options.edge), stone);
    panel.rotation.z = Math.PI / 2;
    panel.position.set(-length / 2 + thickness, top / 2, 0);
    group.add(panel);
  }
  for (const hole of holes) {
    const x = (hole.x - plan.width / 2) / 100;
    const z = (plan.height / 2 - hole.y) / 100;
    box(hole.width / 100, 0.04, hole.height / 100, x, top - (hole.type === 'sink' ? 0.11 : 0.03), z, basin);
  }
}
