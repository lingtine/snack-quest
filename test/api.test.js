import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from '../src/app.js';
import { SNACKS } from '../src/data/snacks.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.resolve(__dirname, '..', 'public');

describe('Snack Quest HTTP API and static assets', () => {
  let server;
  let baseUrl;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  it('GET /health returns 200 JSON { status: "ok" }', async () => {
    const res = await fetch(`${baseUrl}/health`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);

    const body = await res.json();
    assert.deepEqual(body, { status: 'ok' });
  });

  it('GET /get returns all 9 snacks and accurate category counts', async () => {
    const res = await fetch(`${baseUrl}/get`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /application\/json/);

    const body = await res.json();
    assert.equal(body.activeCategory, 'all');
    assert.deepEqual(body.counts, { all: 9, savory: 3, sweet: 3, drinks: 3 });
    assert.equal(body.items.length, 9);
  });

  for (const category of ['savory', 'sweet', 'drinks']) {
    it(`GET /get?category=${category} returns 3 matching snacks with full counts`, async () => {
      const res = await fetch(`${baseUrl}/get?category=${category}`);
      assert.equal(res.status, 200);

      const body = await res.json();
      assert.equal(body.activeCategory, category);
      assert.deepEqual(body.counts, { all: 9, savory: 3, sweet: 3, drinks: 3 });
      assert.equal(body.items.length, 3);
      assert.equal(
        body.items.every((item) => item.category === category),
        true,
      );
    });
  }

  it('GET /get handles case-insensitive categories and empty category param', async () => {
    const upperRes = await fetch(`${baseUrl}/get?category=SWEET`);
    assert.equal(upperRes.status, 200);
    const upperBody = await upperRes.json();
    assert.equal(upperBody.activeCategory, 'sweet');
    assert.equal(upperBody.items.length, 3);

    const emptyRes = await fetch(`${baseUrl}/get?category=`);
    assert.equal(emptyRes.status, 200);
    const emptyBody = await emptyRes.json();
    assert.equal(emptyBody.activeCategory, 'all');
    assert.equal(emptyBody.items.length, 9);
  });

  it('GET /get returns 400 JSON error for invalid categories', async () => {
    const res = await fetch(`${baseUrl}/get?category=spicy`);
    assert.equal(res.status, 400);

    const body = await res.json();
    assert.match(body.error, /Invalid category "spicy"/);
    assert.deepEqual(body.validCategories, ['all', 'savory', 'sweet', 'drinks']);
  });

  it('serves all 9 local food photos on disk with 200 and image/* content type', async () => {
    for (const snack of SNACKS) {
      const diskPath = path.join(PUBLIC_DIR, snack.image.replace(/^\//, ''));
      const stat = await fs.stat(diskPath);
      assert.equal(stat.isFile(), true);
      assert.ok(stat.size > 1000, `Expected ${snack.image} to be non-empty`);

      const res = await fetch(`${baseUrl}${snack.image}`);
      assert.equal(res.status, 200);
      assert.match(res.headers.get('content-type') || '', /^image\//);
    }
  });

  it('serves the frontend HTML shell at GET /', async () => {
    const res = await fetch(`${baseUrl}/`);
    assert.equal(res.status, 200);
    assert.match(res.headers.get('content-type') || '', /text\/html/);
    const html = await res.text();
    assert.match(html, /Snack Quest/);
    assert.match(html, /Surprise me/);
  });
});
