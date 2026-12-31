const test = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const path = require('node:path');

async function loadWorker() {
  const source = await readFile(path.join(__dirname, '..', 'worker.js'), 'utf8');
  const encoded = Buffer.from(source).toString('base64');
  const workerModule = await import(`data:text/javascript;base64,${encoded}`);
  return workerModule.default;
}

test('serves the self-contained 2027 countdown page', async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(new Request('https://example.com/'));
  const body = await response.text();

  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(body, /Holiday 2027/);
  assert.match(body, /<style>/);
  assert.match(body, /<script>/);
  assert.match(body, /id="scene-3d"/);
  assert.match(body, /class="holiday-lights"/);
  assert.doesNotMatch(body, /styles\.css|holiday\.css|script\.js|scene3d\.js/);
});

test('supports HEAD requests', async () => {
  const worker = await loadWorker();
  const response = await worker.fetch(new Request('https://example.com/', { method: 'HEAD' }));

  assert.equal(response.status, 200);
  assert.equal(await response.text(), '');
});

test('returns 404 for unknown paths and 405 for unsupported methods', async () => {
  const worker = await loadWorker();
  const missing = await worker.fetch(new Request('https://example.com/missing'));
  const post = await worker.fetch(new Request('https://example.com/', { method: 'POST' }));

  assert.equal(missing.status, 404);
  assert.equal(post.status, 405);
  assert.equal(post.headers.get('allow'), 'GET, HEAD');
});
