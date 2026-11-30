# LibriQ

A responsive, browser-local college library prototype. Open `dist/index.html` directly, or serve `dist` with any static HTTP server.

## Included

- Welcome overview, searchable and sortable catalogue, personalized subject-based recommendations, favorites.
- Student and librarian password login portals with logout, role-specific access and a session that lasts up to eight hours in the current tab; inventory, damaged-copy checks, restocking, return inspection, membership eligibility, four-book limit, 14-day loans and one 7-day renewal when no queue exists.
- FIFO reservations, restock notices and in-app due-date reminders.
- Self-contained canvas 3D library: orbit, zoom, top view, clickable shelves, destination search, obstacle-aware shortest routes, animated walkthrough, quiet and group study destinations. Keyboard and text controls accompany the canvas.
- Expanded library scenery with miniature student characters and a manager at the help desk. Select a book to bring it forward, choose Pick up selected book to carry it, and choose Drop in return box to watch it return to its original shelf. This visual preview does not create or return loans; the existing borrowing controls manage those records. Unusable stock cannot be picked up in the preview.
- Six mathematics modules: logic and truth tables; combinatorics and proof examples; relation matrices and properties; recurrence forecasts; graph paths, bridges and articulation points; convex optimization and gradient descent.
- Light/dark themes, responsive layouts, JSON data export, localStorage persistence.

## Scope

The floor plan, students, inventory and loan records are sample data. Shared-password login is a browser-side demonstration, not secure server authentication: its passwords and session checks can be inspected or bypassed by someone controlling the browser. There is no shared server database, email delivery, background push delivery, trained recommendation service, or live indoor positioning. Data persists in this browser only. A real campus rollout requires individual accounts, server-side password verification and authorization, a shared database, a surveyed floor plan and background notifications.

## Demo login

- Student portal password: `Student@1234`
- Librarian portal password: `Library@1234`

Select the portal and enter its password. No username is needed. Passwords are case-sensitive. Log out before entering the other portal. Refreshing retains the session in the same tab until it expires. Closing the tab normally clears its session storage. Library records and theme choices persist after logout.

Recommendations rank subject interests, usable availability and favorites. The optimization lab demonstrates a separate mathematical allocation model; it does not claim to train the recommender.

## Validation

Run `node test-core.cjs` for borrowing and reservation invariants, grid routes and numerical checks. `node --check dist/app.js` checks JavaScript syntax. Browser smoke tests are in `test-browser.cjs` when a Playwright environment is available.

`node test-scene.cjs` exercises pickup/return animations, cancellation, reduced motion, unchanged loan records, and responsive scene controls against the local preview on port 4174.

## Demonstrate the damaged-copy flow

1. Open Artificial Intelligence: A Modern Approach. Its only copy is damaged; borrowing is blocked.
2. Reserve it, log out, sign in through the Librarian portal, and choose Restock +1.
3. Log out and sign in through the Student portal. The reservation is ready and its new usable copy can be borrowed.
4. Return it with torn pages to update the damaged count again.

The fonts are loaded from Google Fonts when available; system fonts are the offline fallback. All illustrations, covers and 3D geometry are local assets or generated directly by this source.
