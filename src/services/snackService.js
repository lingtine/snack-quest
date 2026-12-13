import { SNACKS, VALID_CATEGORIES } from '../data/snacks.js';

const MAX_CATEGORY_DISPLAY_LENGTH = 40;

function formatInvalidCategory(rawValue) {
  const stringValue = String(rawValue);
  if (stringValue.length <= MAX_CATEGORY_DISPLAY_LENGTH) {
    return stringValue;
  }
  return `${stringValue.slice(0, MAX_CATEGORY_DISPLAY_LENGTH)}...`;
}

export function normalizeCategory(rawCategory) {
  if (rawCategory === undefined || rawCategory === null) {
    return { ok: true, category: 'all' };
  }

  if (typeof rawCategory !== 'string') {
    return {
      ok: false,
      error: `Invalid category parameter. Allowed categories: ${VALID_CATEGORIES.join(', ')}.`,
      validCategories: [...VALID_CATEGORIES],
    };
  }

  const trimmed = rawCategory.trim();
  if (trimmed === '') {
    return { ok: true, category: 'all' };
  }

  const normalized = trimmed.toLowerCase();
  if (!VALID_CATEGORIES.includes(normalized)) {
    return {
      ok: false,
      error: `Invalid category "${formatInvalidCategory(trimmed)}". Allowed categories: ${VALID_CATEGORIES.join(', ')}.`,
      validCategories: [...VALID_CATEGORIES],
    };
  }

  return { ok: true, category: normalized };
}

export function getCategoryCounts() {
  const counts = {
    all: SNACKS.length,
    savory: 0,
    sweet: 0,
    drinks: 0,
  };

  for (const snack of SNACKS) {
    if (Object.prototype.hasOwnProperty.call(counts, snack.category)) {
      counts[snack.category] += 1;
    }
  }

  return counts;
}

function cloneSnack(snack) {
  return { ...snack };
}

export function querySnacks(rawCategory) {
  const validation = normalizeCategory(rawCategory);
  if (!validation.ok) {
    return {
      ok: false,
      status: 400,
      payload: {
        error: validation.error,
        validCategories: validation.validCategories,
      },
    };
  }

  const activeCategory = validation.category;
  const matchingSnacks =
    activeCategory === 'all'
      ? SNACKS
      : SNACKS.filter((snack) => snack.category === activeCategory);

  return {
    ok: true,
    status: 200,
    payload: {
      activeCategory,
      counts: getCategoryCounts(),
      items: matchingSnacks.map(cloneSnack),
    },
  };
}
