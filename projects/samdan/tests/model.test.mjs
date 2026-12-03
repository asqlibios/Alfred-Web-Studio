import test from 'node:test';
import assert from 'node:assert/strict';
import { surfacePlan } from '../../../master-template/core/source/surface-studio/model.mjs';
import { normalizeSelection, materials } from '../src/catalog.mjs';

test('straight, L and U plans share a consistent gross area model', () => {
  const dimensions = { length: 240, depth: 60, left: 150, right: 180 };
  assert.equal(surfacePlan({ ...dimensions, shape: 'straight' }).area, 1.44);
  assert.equal(surfacePlan({ ...dimensions, shape: 'l' }).area, 1.98);
  assert.equal(surfacePlan({ ...dimensions, shape: 'u' }).area, 2.7);
  assert.equal(surfacePlan({ ...dimensions, shape: 'u' }).points.length, 8);
});

test('invalid saved selections are restored to safe dimensions and known catalog IDs', () => {
  const data = normalizeSelection({ material: '__proto__', length: -4, depth: 'NaN', right: 10000, product: 'sink', shape: 'u', thickness: 7 });
  assert.equal(data.material, materials[0].id);
  assert.equal(data.product, 'sink');
  assert.equal(data.shape, 'straight');
  assert.equal(data.length, 45);
  assert.equal(data.depth, 55);
  assert.equal(data.right, 400);
  assert.equal(data.thickness, 20);
});
