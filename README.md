# Snack Quest

A warm, responsive café snack picker built with **Node.js 22**, **Express**, and **plain HTML/CSS/JS** (zero frontend build step, zero database, zero login, zero runtime AI calls).

## Features

- **9 Immutable Snacks**: 3 Savory, 3 Sweet, and 3 Drinks stored in a deeply frozen in-memory catalog (`src/data/snacks.js`) with locally stored offline-generated photography under `public/images/`.
- **Category Filters with Live Counts**: `All (9)`, `Savory (3)`, `Sweet (3)`, and `Drinks (3)`, synced with the URL (`/?category=savory|sweet|drinks`) so reloads preserve the active category.
- **Non-Repeating `Surprise me` Picker**: Highlights a random item in the active category without repeating the currently highlighted item (when 2+ items exist), smoothly scrolls the card into view, shows a spotlight banner, and clears when switching categories.
- **Graceful Recovery**: Friendly error UI for invalid `?category=` values (`400`) and network/server errors, plus SVG fallback if an image fails to load.

## Getting Started

Requires **Node.js 22+**.

```bash
npm install
npm start
```

Open `http://localhost:3000`.

## API Contract

### `GET /get`

Optional query parameter: `category` (`all`, `savory`, `sweet`, `drinks`; case-insensitive; defaults to `all`).

- `200 OK`: returns `{ activeCategory, counts, items }`
- `400 Bad Request`: returns `{ error, validCategories }` for unknown categories

## Running Tests

```bash
npm test
```
