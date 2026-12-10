# Development progress

## Phase 15 — Final testing, performance, and mobile optimisation complete

- Split the secondary frontend routes and kept Three.js, Rapier, and the development-only motion code off the landing page. Initial JavaScript dropped from 489.51 to 326.25 kB minified, or 161.79 to 106.83 kB gzip.
- Batched static village meshes by material. Headless Chrome with software WebGL measured median draw calls per frame in the follow view dropping from 225 to 64 at 1440 × 900 and from 149 to 56 at 390 × 844. Compact canvas resolution dropped from 534 × 592 to 356 × 394 pixels in the mobile profile.
- Simplified compact viewpoint selection, positioned the directional pad beside the canvas in touch landscape, and paused animated rendering while a mission dialog is open.
- Laravel passed 32 tests with 225 assertions. Pint, Composer validation and platform checks, ESLint, TypeScript, and the production build passed. Chrome verified the full quest, physics, audio, leaderboard, greeting, and admin analytics flows. The built assets passed guest resume, viewport and touch checks, direct routing, and WebGL recovery through a temporary same-origin Laravel setup.

## Phase 14 — Complete

- Added the protected game analytics dashboard at `/admin` and the read-only `GET /api/v1/admin/analytics` endpoint.
- The dashboard reports guest entries, restorations, mission completions, fragment pickups, leaderboard publications, and greetings across 7, 30, and 90 calendar days. It includes daily activity, guest cohort progress, and a per-mission breakdown.
- Added reporting indexes and applied the migration to the existing SQLite database. Reports contain aggregate counts.
- Chrome verified administrator sign-in, live metrics, all date windows, the daily table, network retry, desktop and mobile layouts, reload, and sign-in recovery after session expiry.
- Laravel passed 32 tests with 225 assertions, including administrator access, period boundaries, cohort counting, and aggregate-only output. Pint, ESLint, TypeScript, and the production build passed. The WebGL and Rapier size warnings remain.

## Phase 13 — Complete

- Added an opt-in public leaderboard with server-measured restoration times, stable ranking, and one published result per guest. The newest migration created the leaderboard and greeting tables in the existing SQLite database.
- Added personalised Christmas cards with an unlisted public route, link copying, and a mobile-friendly card layout. Identical submissions by the same guest reuse the share link. Chrome verified opt-in publication, the published name after reload, CSRF rejection, clipboard copying, and opening the greeting on mobile without a session.
- Laravel passed 29 tests with 196 assertions. Pint, ESLint, TypeScript, and the production build passed. The lazy WebGL and Rapier chunks still trigger Vite size warnings.

## Phase 12 — Complete

- Added the original *Winter Lanterns* loop and five synthesized effects for footsteps, mission completion, fragment pickups, restoration, and fireworks. The six local MP3s live in `frontend/public/audio/`.
- Howler starts on explicit opt-in, pauses in a hidden tab, and unloads when leaving the village. The player can mute audio or adjust a volume preference that survives reload. Chrome verified actual music and cue playback through Web Audio, mute, volume persistence, visibility pause and resume, and playback teardown on navigation.

## Phase 11 — Complete

- Added the saved star restoration milestone, available after all five missions and five fragment pickups. Reloading a restored guest session shows the illuminated village.
- Added a plaza cinematic with five converging fragments, the reconstructed star, fireworks, snowfall, and warmer lighting. Players can skip or replay it. Reduced motion shows the restored scene directly.
- The restoration migration ran against the development SQLite database. Existing guest progress carries forward. Chrome verified the full five-mission and five-pickup flow, the cinematic, replay and skip, reload persistence, and reduced-motion restoration.

## Phase 10 — Complete

- Added five interactive mini-games covering lantern sequencing, chime memory, gift sorting, sleigh lane selection, and clock-dial alignment.
- Laravel validates each submission and saves idempotent completion. Completed missions unlock the corresponding 3D pickups. Previously collected fragments remain saved. Chrome verified all five playable challenges, recovery from a wrong attempt, and the mobile mission dialog.
- Laravel passed 26 tests with 167 assertions across mission validation, pickup gating, legacy progress, restoration eligibility, isolation, and repeat requests. Pint, ESLint, TypeScript, and the production build passed. Vite continues to warn about the lazy WebGL and Rapier bundles.

## Phase 09 — Complete

- Placed five collectible star fragments at Lantern Trail, Frozen Chimes, the workshop, the sleigh station, and the bell tower. A Rapier sensor triggers each pickup, and the tracker shows confirmed progress and offers retry after a failed save.
- Added guest fragment read and collection endpoints. The write uses the encrypted guest cookie, CSRF protection, and the existing unique mission-progress key. Repeated requests keep the first timestamp and any existing mission completion.
- Verified all five pickups, keyboard and mobile touch collection, retry after a failed save, reload persistence, removal of collected pickups, guest isolation, and CSRF rejection in Chrome with software WebGL.
- Laravel passed 23 tests with 128 assertions. Pint, ESLint, TypeScript, and the production build passed. The lazy WebGL and Rapier chunks still trigger Vite size warnings.
- Collection is triggered by browser-side proximity. Mission validation, reconstruction, and the celebration are scheduled for later phases.

## Phase 08 — Complete

- Added the default **Follow elf** camera with responsive framing, smoothing, and obstruction detection. The six fixed inspection views remain available. Reset restores the entrance position and follow view.
- Added a 60 Hz Rapier simulation with a kinematic player capsule, gravity, ground snapping, low-step traversal, and colliders for structures, lanterns, trees, props, terrain, and the village boundary.
- Verified follow-camera tracking and shortening, plaza stepping, sliding along obstacles, collisions with the pedestal, cottage and tower, boundary limits, fixed views, reset, and mobile movement in Chrome with software WebGL. Reduced-motion rendering returned to idle after the elf stopped.
- ESLint, TypeScript, and the production build passed. Laravel passed 19 tests with 105 assertions. Vite reports size warnings for the shared WebGL chunk and the lazy game chunk containing Rapier.

## Phase 07 — Complete

- Added a procedural playable elf with facing direction and a walk cycle. The elf spawns on the entrance path and stays within the village boundary.
- Added WASD, arrow-key, and touchscreen directional controls. Inputs are camera-relative, diagonal speed is normalized, and held inputs clear when focus is lost or a touch is canceled.
- Added **Reset elf position**, which returns the elf to the entrance and restores the village overview. Reduced motion suppresses the walk cycle while preserving movement.
- Verified rendered movement, stopping, keyboard and touch input, diagonal movement, focus-loss cleanup, reduced motion, and reset in Chrome at desktop and mobile viewport sizes.
- ESLint, TypeScript, and the production build passed. Laravel passed 19 tests with 105 assertions. The shared WebGL bundle still reports the existing Vite size warning.

## Phase 06 — Complete

- Replaced the verification clearing with a procedural Christmas village. The environment includes a central star plaza, connected snowy paths, lanterns, seven cottages and workshop buildings, a frozen pond with chimes, a sleigh station, a bell tower, a surrounding pine forest, and mountain ridges.
- Added six fixed viewpoints within the guest journey. The buttons support keyboard and touch input, with portrait framing and on-demand scene redraws for reduced motion. The forest batches 35 trees into two instanced meshes.
- Verified actual WebGL rendering for all six viewpoints, desktop and 390px mobile layouts, keyboard selection, reduced-motion redraws, guest gating, and renderer retry in Chrome with software WebGL.
- ESLint, TypeScript, and the production build passed. Laravel passed 19 tests with 105 assertions. The shared, lazy-loaded WebGL chunk still emits Vite’s size warning at about 918 kB minified and 243 kB gzip.

## Phase 05 — Complete

- The verified guest journey now lazy-loads the Three.js game canvas and a procedural winter clearing. The renderer, world scene, and shared star mesh have separate modules.
- Added a responsive perspective view, capped pixel density, rendering pause for hidden tabs, static rendering under reduced motion, and retry for renderer startup or context problems.
- Chrome with software WebGL verified the guest gate, loading state, actual draw calls and animated frames, tab visibility handling, context loss and recovery, mobile viewport sizing, reduced motion, startup fallback and retry, and the existing development preview.
- ESLint, TypeScript, and the production build passed. Laravel passed 19 tests with 105 assertions. The shared, lazy-loaded WebGL chunk still emits Vite’s size warning at about 918 kB minified and 243 kB gzip.

## Phase 04 — Complete

- Replaced the public home screen with the cinematic Christmas landing page and responsive village artwork. The WebGL development screen is available at `/development`.
- Added CSRF-protected guest entry and a session handoff at `/journey`. Guest sessions use a separate encrypted, HttpOnly cookie, with a 30-day browser lifetime. No new database migration was required.
- Fixed an admin API redirect that returned HTTP 500 for unsigned requests without a JSON Accept header. Those requests now receive the same JSON HTTP 401 response as API clients.
- Verified desktop and 390px mobile layouts in Chrome. Guest creation, session reuse after reload and repeat entry, separate browser sessions, interrupted connection recovery, missing-session feedback, and real CSRF rejection passed.
- Laravel tests, Pint, ESLint, TypeScript, and the production build passed. The lazy-loaded WebGL chunk still triggers the existing Vite size warning.

### Landing artwork

Built-in ImageGen generated the source for `frontend/public/images/christmas-village.webp` and its mobile crop `frontend/public/images/christmas-village-mobile.webp`.

> Cinematic wide landscape key art for an original Christmas adventure game website, realistic stylized 3D environment. A snowy alpine village at midnight, timber cottages with soft amber windows, frosted fir trees and distant blue peaks. A bright fractured champagne-gold star floating above the village square at the right of center, fine drifting snow and subtle glowing fragments. Put the focal star around 68 percent across and 38 percent down. Keep the left third atmospheric and predominantly dark midnight navy for ivory text overlaid by the website. Frame as a wide desktop hero that can also crop around the right side for mobile. Deep blue shadows, soft ivory snow, warm gold lights, intricate but believable materials. No people, no lettering, no interface, no logos or watermark.

## Phase 03 — Complete

- Added the administrator flag, defaulting to false, and an interactive account-provisioning command. Existing accounts retain their current access. The local upgrade did not create a default administrator.
- Added the `/admin` sign-in screen and the API for creating, inspecting, and ending admin sessions. The API uses same-origin Sanctum session authentication, role checks, Laravel CSRF protection, and login throttling.
- Applied the admin migration. All five migrations report Ran. Laravel passed **14 tests and 78 assertions**, including non-admin denial, role revocation, rate limiting, session rotation, and hashed account provisioning. Pint, frontend lint, and the production build passed.
- Verified real CSRF rejection and the sign-in, refresh, and sign-out flow in Chrome with a temporary database. Verified the development proxy serves the CSRF cookie and returns HTTP 401 for guests, HTTP 419 for a login request missing CSRF proof, and HTTP 200 for the public catalog.

## Phase 02 — Complete

- Added SQLite tables and Eloquent models for the mission catalog, guest game sessions, and mission progress. Each session has at most one progress row per mission.
- Seeded five provisional catalog entries, each with a unique fragment code. The default seeder creates catalog records only.
- Added public, read-only mission list and detail endpoints under `/api/v1/missions`.
- Applied the additive migration to the existing SQLite database. All four migrations report Ran.
- Laravel passed **8 tests and 25 assertions**, including catalog seeding and order, detail and error responses, progress isolation and cascading deletion, and duplicate prevention. Pint passed on the changed PHP files.
- The direct Laravel URL and Vite proxy both returned healthy SQLite status, five ordered missions, valid mission detail, and HTTP 404 for an unknown slug.

## Phase 01 — Complete

- Initialized Git at the project root and installed Laravel and React in the existing `backend/` and `frontend/` directories. Composer and npm lockfiles capture the resolved dependencies.
- Configured Laravel for local development in Asia/Kolkata with a generated app key, file sessions and cache, a synchronous queue, local logging, and SQLite. All three default migrations ran.
- Added the versioned health API, including an actual SQL query, a safe HTTP 503 response, and isolated feature tests. Sanctum is installed for the future admin phase.
- Added the React development screen, live API and SQLite status with loading and retry, a client-side 404 route, and a lazy-loaded procedural WebGL star with reduced-motion support and a fallback. The health screen owns its local request state. Zustand is available for future shared state.
- Added TypeScript strict mode, ESLint, Tailwind’s Vite plugin, the source alias, and the development API proxy. The same-origin API requires no cross-origin permissions.

## Verification

| Check | Result |
| --- | --- |
| PHP, Composer, Node, npm, Git and SQLite extensions | PHP 8.5.12, Composer 2.10.3, Node 24.16.0, npm 11.13.0, Git 2.50.1, SQLite 3.54.1. PDO, pdo_sqlite and sqlite3 loaded. |
| Composer validation and platform checks | Passed. |
| Laravel routes and migration status | API route registered. All three migrations report Ran. |
| Laravel tests | 4 passed, 7 assertions. The health tests cover HTTP 200 with in-memory SQLite and HTTP 503 when SQLite cannot open the configured path. |
| Direct and proxied HTTP checks | Both returned HTTP 200 with `database: connected`. |
| Frontend dependencies, lint, and build | Strict peer installation, ESLint, TypeScript, and Vite production build passed. npm reported zero vulnerabilities during installation. |
| Headless Chrome | Verified API status, loading, interrupted connection, retry, 404, WebGL draw calls and changing frames, reduced motion, WebGL fallback, and the 360px layout. Desktop and mobile-width screenshots were inspected. |

## Known limitations and outstanding work

Vite still reports size warnings for the lazy WebGL and Rapier game chunks (about 243 kB and 860 kB gzip). Chrome verification used software WebGL and emulated mobile viewports. Physical-device performance and public hosting remain unverified.

