import {
  buildUrlForCategory,
  pickSurpriseItem,
  readCategoryFromSearch,
} from './picker.js';

const FALLBACK_IMAGE_SVG =
  'data:image/svg+xml,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" role="img" aria-label="Snack photo unavailable">
      <rect width="400" height="300" fill="#FFF0E0"/>
      <circle cx="200" cy="126" r="46" fill="#FDEFD9" stroke="#E85D04" stroke-width="6"/>
      <path d="M182 126h36M200 108v36" stroke="#E85D04" stroke-width="6" stroke-linecap="round"/>
      <text x="200" y="212" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="700" fill="#6E5646">Photo unavailable</text>
    </svg>`,
  );

const state = {
  activeCategory: 'all',
  lastRequestedCategory: 'all',
  visibleItems: [],
  counts: { all: 9, savory: 3, sweet: 3, drinks: 3 },
  highlightedId: null,
  requestCounter: 0,
};

const elements = {
  filterButtons: Array.from(document.querySelectorAll('.filter-pill')),
  surpriseBtn: document.getElementById('surprise-btn'),
  spotlightBanner: document.getElementById('spotlight-banner'),
  spotlightName: document.getElementById('spotlight-name'),
  spotlightCategory: document.getElementById('spotlight-category'),
  spotlightDescription: document.getElementById('spotlight-description'),
  errorBanner: document.getElementById('error-banner'),
  errorTitle: document.getElementById('error-title'),
  errorMessage: document.getElementById('error-message'),
  errorActionBtn: document.getElementById('error-action-btn'),
  loadingState: document.getElementById('loading-state'),
  snackGrid: document.getElementById('snack-grid'),
};

function isSafeImagePath(imagePath) {
  return typeof imagePath === 'string' && imagePath.startsWith('/images/');
}

function updateFilterPills(activeCategory, counts) {
  for (const button of elements.filterButtons) {
    const category = button.dataset.category;
    const isActive = category === activeCategory;
    button.classList.toggle('is-active', isActive);
    button.setAttribute('aria-pressed', String(isActive));

    const countEl = button.querySelector('[data-count-for]');
    if (countEl && counts && typeof counts[category] === 'number') {
      countEl.textContent = `(${counts[category]})`;
    }
  }
}

function clearHighlight() {
  state.highlightedId = null;
  elements.spotlightBanner.hidden = true;

  const cards = elements.snackGrid.querySelectorAll('.snack-card');
  for (const card of cards) {
    card.classList.remove('is-highlighted');
    const badge = card.querySelector('.snack-picked-badge');
    if (badge) {
      badge.remove();
    }
  }
}

function hideError() {
  elements.errorBanner.hidden = true;
  elements.errorBanner.dataset.errorKind = '';
}

function showError({ kind, title, message, actionLabel }) {
  elements.errorBanner.dataset.errorKind = kind;
  elements.errorTitle.textContent = title;
  elements.errorMessage.textContent = message;
  elements.errorActionBtn.textContent = actionLabel;
  elements.errorBanner.hidden = false;
}

function createSnackCard(snack) {
  const card = document.createElement('article');
  card.className = 'snack-card';
  card.dataset.snackId = snack.id;
  card.dataset.category = snack.category;

  const media = document.createElement('div');
  media.className = 'snack-media';

  const img = document.createElement('img');
  img.className = 'snack-image';
  img.alt = snack.name;
  img.loading = 'eager';
  img.decoding = 'async';
  img.src = isSafeImagePath(snack.image) ? snack.image : FALLBACK_IMAGE_SVG;
  img.addEventListener('error', () => {
    if (img.dataset.fallbackApplied === 'true') {
      return;
    }
    img.dataset.fallbackApplied = 'true';
    img.src = FALLBACK_IMAGE_SVG;
  });

  const categoryBadge = document.createElement('span');
  categoryBadge.className = 'snack-category-badge';
  categoryBadge.textContent = snack.categoryLabel;

  media.append(img, categoryBadge);

  const body = document.createElement('div');
  body.className = 'snack-body';

  if (snack.tag) {
    const tag = document.createElement('span');
    tag.className = 'snack-tag';
    tag.textContent = snack.tag;
    body.append(tag);
  }

  const title = document.createElement('h2');
  title.className = 'snack-name';
  title.textContent = snack.name;

  const description = document.createElement('p');
  description.className = 'snack-description';
  description.textContent = snack.description;

  body.append(title, description);
  card.append(media, body);

  return card;
}

function renderSnacks(items) {
  elements.snackGrid.replaceChildren();

  const fragment = document.createDocumentFragment();
  for (const snack of items) {
    fragment.append(createSnackCard(snack));
  }

  elements.snackGrid.append(fragment);
  elements.surpriseBtn.disabled = items.length === 0;
}

function highlightSnack(snack) {
  if (!snack) {
    return;
  }

  clearHighlight();
  state.highlightedId = snack.id;

  const card = Array.from(elements.snackGrid.querySelectorAll('.snack-card')).find(
    (node) => node.dataset.snackId === snack.id,
  );

  if (card) {
    void card.offsetWidth;
    card.classList.add('is-highlighted');

    const media = card.querySelector('.snack-media');
    if (media) {
      const pickedBadge = document.createElement('span');
      pickedBadge.className = 'snack-picked-badge';
      pickedBadge.textContent = 'Picked for you';
      media.append(pickedBadge);
    }

    card.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  elements.spotlightName.textContent = snack.name;
  elements.spotlightCategory.textContent = snack.categoryLabel;
  elements.spotlightDescription.textContent = snack.description;
  elements.spotlightBanner.hidden = false;
}

function buildApiUrl(category) {
  if (!category || category === 'all') {
    return '/get';
  }
  return `/get?category=${encodeURIComponent(category)}`;
}

async function loadCategory(category, { updateHistory = false } = {}) {
  const requestId = ++state.requestCounter;
  state.lastRequestedCategory = category;

  clearHighlight();
  hideError();
  elements.loadingState.hidden = false;
  elements.surpriseBtn.disabled = true;

  if (updateHistory) {
    const nextUrl = buildUrlForCategory(category, window.location.pathname);
    const currentUrl = `${window.location.pathname}${window.location.search}`;
    if (nextUrl !== currentUrl) {
      window.history.pushState({ category }, '', nextUrl);
    }
  }

  try {
    const response = await fetch(buildApiUrl(category), {
      headers: { Accept: 'application/json' },
    });

    let payload = null;
    try {
      payload = await response.json();
    } catch {
      payload = null;
    }

    if (requestId !== state.requestCounter) {
      return;
    }

    elements.loadingState.hidden = true;

    if (response.status === 400) {
      state.activeCategory = null;
      state.visibleItems = [];
      updateFilterPills(null, state.counts);
      renderSnacks([]);
      showError({
        kind: 'invalid-category',
        title: 'Unknown snack category',
        message:
          (payload && payload.error) ||
          'That category is not on the menu. Choose All, Savory, Sweet, or Drinks.',
        actionLabel: 'Show All Snacks',
      });
      return;
    }

    if (!response.ok || !payload || !Array.isArray(payload.items)) {
      state.activeCategory = null;
      state.visibleItems = [];
      updateFilterPills(null, state.counts);
      renderSnacks([]);
      showError({
        kind: 'api-error',
        title: 'Snack menu is temporarily unavailable',
        message:
          (payload && payload.error) ||
          'We could not fetch the snack list right now. Please try again.',
        actionLabel: 'Try Again',
      });
      return;
    }

    state.activeCategory = payload.activeCategory;
    state.counts = payload.counts;
    state.visibleItems = payload.items;

    updateFilterPills(state.activeCategory, state.counts);
    renderSnacks(state.visibleItems);
  } catch {
    if (requestId !== state.requestCounter) {
      return;
    }

    elements.loadingState.hidden = true;
    state.activeCategory = null;
    state.visibleItems = [];
    updateFilterPills(null, state.counts);
    renderSnacks([]);
    showError({
      kind: 'network-error',
      title: 'Connection hiccup',
      message: 'We could not reach the Snack Quest kitchen. Check your connection and try again.',
      actionLabel: 'Try Again',
    });
  }
}

for (const button of elements.filterButtons) {
  button.addEventListener('click', () => {
    const category = button.dataset.category || 'all';
    loadCategory(category, { updateHistory: true });
  });
}

elements.surpriseBtn.addEventListener('click', () => {
  const picked = pickSurpriseItem(state.visibleItems, state.highlightedId);
  if (picked) {
    highlightSnack(picked);
  }
});

elements.errorActionBtn.addEventListener('click', () => {
  const kind = elements.errorBanner.dataset.errorKind;
  if (kind === 'invalid-category') {
    loadCategory('all', { updateHistory: true });
    return;
  }
  loadCategory(state.lastRequestedCategory || 'all', { updateHistory: false });
});

window.addEventListener('popstate', () => {
  const category = readCategoryFromSearch(window.location.search);
  loadCategory(category, { updateHistory: false });
});

const initialCategory = readCategoryFromSearch(window.location.search);
loadCategory(initialCategory, { updateHistory: false });
