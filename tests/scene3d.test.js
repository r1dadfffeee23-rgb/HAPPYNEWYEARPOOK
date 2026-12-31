const test = require('node:test');
const assert = require('node:assert/strict');
const { projectPoint, rotatePoint } = require('../scene3d.js');

test('rotates points in three-dimensional space', () => {
  const [x, y, z] = rotatePoint([1, 0, 0], 0, Math.PI / 2, 0);

  assert.ok(Math.abs(x) < 1e-10);
  assert.equal(y, 0);
  assert.ok(Math.abs(z + 1) < 1e-10);
});

test('applies perspective projection', () => {
  const center = projectPoint([0, 0, 0], 800, 400);
  const near = projectPoint([0, 0, 1], 800, 400);

  assert.equal(center.x, 400);
  assert.equal(center.y, 200);
  assert.equal(center.scale, 1);
  assert.ok(near.scale > center.scale);
});
