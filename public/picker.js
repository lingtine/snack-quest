export const VALID_CATEGORIES = Object.freeze(['all', 'savory', 'sweet', 'drinks']);

export function pickSurpriseItem(items, currentId = null, randomFn = Math.random) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  if (items.length === 1) {
    return items[0];
  }

  const candidates =
    currentId !== null && currentId !== undefined
      ? items.filter((item) => item && item.id !== currentId)
      : items;

  const pool = candidates.length > 0 ? candidates : items;
  const rawRandom = Number(randomFn());
  const clamped = Number.isFinite(rawRandom)
    ? Math.min(0.999999999999, Math.max(0, rawRandom))
    : 0;
  const index = Math.floor(clamped * pool.length);

  return pool[index];
}

export function readCategoryFromSearch(searchString = '') {
  const params = new URLSearchParams(searchString);
  const raw = params.get('category');

  if (raw === null) {
    return 'all';
  }

  const trimmed = raw.trim();
  return trimmed === '' ? 'all' : trimmed;
}

export function buildUrlForCategory(category, pathname = '/') {
  const normalized = typeof category === 'string' ? category.trim().toLowerCase() : 'all';
  if (!normalized || normalized === 'all') {
    return pathname || '/';
  }
  return `${pathname || '/'}?category=${encodeURIComponent(normalized)}`;
}
