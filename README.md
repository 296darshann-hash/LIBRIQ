# LibriQ

A responsive, browser-local college library prototype. Open `dist/index.html` directly, or serve `dist` with any static HTTP server.

## Included

- Welcome overview, searchable and sortable catalogue, personalized subject-based recommendations, favorites.
- Student and librarian demonstration views; inventory, damaged-copy checks, restocking, return inspection, membership eligibility, four-book limit, 14-day loans and one 7-day renewal when no queue exists.
- FIFO reservations, restock notices and in-app due-date reminders.
- Self-contained canvas 3D library: orbit, zoom, top view, clickable shelves, destination search, obstacle-aware shortest routes, animated walkthrough, quiet and group study destinations. Keyboard and text controls accompany the canvas.
- Six mathematics modules: logic and truth tables; combinatorics and proof examples; relation matrices and properties; recurrence forecasts; graph paths, bridges and articulation points; convex optimization and gradient descent.
- Light/dark themes, responsive layouts, JSON data export, localStorage persistence.

## Scope

The floor plan, students, inventory and loan records are sample data. The role selector is a demonstration, not authentication. There is no shared server database, email delivery, background push delivery, trained recommendation service, or live indoor positioning. Data persists in this browser only. A real campus rollout requires secured accounts, server-side authorization, a shared database, a surveyed floor plan and background notifications.

Recommendations rank subject interests, usable availability and favorites. The optimization lab demonstrates a separate mathematical allocation model; it does not claim to train the recommender.

## Validation

Run `node test-core.cjs` for borrowing and reservation invariants, grid routes and numerical checks. `node --check dist/app.js` checks JavaScript syntax. Browser smoke tests are in `test-browser.cjs` when a Playwright environment is available.

## Demonstrate the damaged-copy flow

1. Open Artificial Intelligence: A Modern Approach. Its only copy is damaged; borrowing is blocked.
2. Reserve it, then switch to Librarian view and choose Restock +1.
3. Switch back to Student view. The reservation is ready and its new usable copy can be borrowed.
4. Return it with torn pages to update the damaged count again.

The fonts are loaded from Google Fonts when available; system fonts are the offline fallback. All illustrations, covers and 3D geometry are local assets or generated directly by this source.
