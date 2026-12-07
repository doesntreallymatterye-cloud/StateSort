import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.mjs';

async function withServer(run) {
  const server = createAppServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  try {
    await run(`http://127.0.0.1:${server.address().port}`);
  } finally {
    await new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve()));
  }
}

test('the local runner serves the page and ES modules with browser-compatible content types', () => withServer(async base => {
  const page = await fetch(base);
  assert.equal(page.status, 200);
  assert.match(page.headers.get('content-type'), /text\/html/);
  assert.match(await page.text(), /<!doctype html>/i);
  const module = await fetch(`${base}/src/core.mjs`);
  assert.equal(module.status, 200);
  assert.match(module.headers.get('content-type'), /javascript/);
  const head = await fetch(`${base}/styles.css`, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert.equal(await head.text(), '');
}));

test('the runner exposes only app assets and never project documents or arbitrary paths', () => withServer(async base => {
  for (const route of ['/README.md', '/docs/PROJECT_BRIEF.md', '/missing', '/src/../README.md', '/%2e%2e/README.md']) {
    const response = await fetch(`${base}${route}`);
    assert.equal(response.status, 404, route);
    assert.equal(await response.text(), 'Not found');
  }
}));

test('the static runner rejects write requests', () => withServer(async base => {
  const response = await fetch(base, { method: 'POST', body: 'unwanted data' });
  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET, HEAD');
}));
