import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORY_LABELS, SNACKS, VALID_CATEGORIES } from '../src/data/snacks.js';
import { querySnacks } from '../src/services/snackService.js';

describe('Snack catalog immutability', () => {
  it('deeply freezes SNACKS, VALID_CATEGORIES, CATEGORY_LABELS, and every item', () => {
    assert.equal(Object.isFrozen(SNACKS), true);
    assert.equal(Object.isFrozen(VALID_CATEGORIES), true);
    assert.equal(Object.isFrozen(CATEGORY_LABELS), true);
    assert.equal(SNACKS.length, 9);

    for (const snack of SNACKS) {
      assert.equal(Object.isFrozen(snack), true);
    }
  });

  it('rejects strict-mode mutations to the catalog and individual snack items', () => {
    assert.throws(() => {
      SNACKS.push({ id: 'extra' });
    }, TypeError);

    assert.throws(() => {
      SNACKS[0].name = 'Mutated Snack';
    }, TypeError);

    assert.throws(() => {
      VALID_CATEGORIES.push('spicy');
    }, TypeError);
  });

  it('returns fresh cloned objects from querySnacks so mutating results never affects catalog', () => {
    const first = querySnacks('savory');
    assert.equal(first.ok, true);
    assert.notEqual(first.payload.items[0], SNACKS[0]);

    first.payload.items[0].name = 'Changed Copy';
    first.payload.counts.savory = 999;

    const second = querySnacks('savory');
    assert.equal(second.payload.items[0].name, 'Truffle Parmesan Fries');
    assert.equal(second.payload.counts.savory, 3);
  });
});
