import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildUrlForCategory,
  pickSurpriseItem,
  readCategoryFromSearch,
} from '../public/picker.js';
import { SNACKS } from '../src/data/snacks.js';

describe('Surprise me picker & URL helpers', () => {
  it('returns null for empty or non-array inputs', () => {
    assert.equal(pickSurpriseItem([]), null);
    assert.equal(pickSurpriseItem(null), null);
  });

  it('returns the sole item when only one item is available', () => {
    const single = [SNACKS[0]];
    assert.equal(pickSurpriseItem(single, SNACKS[0].id), SNACKS[0]);
  });

  it('never repeats the currently highlighted item when 2+ items exist', () => {
    const sweetSnacks = SNACKS.filter((item) => item.category === 'sweet');
    let currentId = null;

    for (let step = 0; step < 30; step += 1) {
      const picked = pickSurpriseItem(sweetSnacks, currentId);
      assert.ok(picked);
      assert.equal(picked.category, 'sweet');
      if (currentId !== null) {
        assert.notEqual(picked.id, currentId);
      }
      currentId = picked.id;
    }
  });

  it('stays deterministic when supplied a custom randomFn', () => {
    const items = SNACKS.slice(0, 3);
    const picked = pickSurpriseItem(items, items[0].id, () => 0);
    assert.equal(picked.id, items[1].id);
  });

  it('parses and builds category URLs cleanly for reload sync', () => {
    assert.equal(readCategoryFromSearch(''), 'all');
    assert.equal(readCategoryFromSearch('?category='), 'all');
    assert.equal(readCategoryFromSearch('?category=sweet'), 'sweet');
    assert.equal(readCategoryFromSearch('?category=nope'), 'nope');

    assert.equal(buildUrlForCategory('all'), '/');
    assert.equal(buildUrlForCategory('sweet'), '/?category=sweet');
    assert.equal(buildUrlForCategory('Drinks'), '/?category=drinks');
  });
});
