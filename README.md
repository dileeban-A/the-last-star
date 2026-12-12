# THE LAST STAR

**Bring Christmas Back to Life.**

THE LAST STAR is a cinematic Christmas browser adventure. The player will explore a snowy village, recover five fragments of its magical star, and restore the village’s light. Phase 15 verifies the full game and improves loading, rendering performance, and touch layouts.

## Stack and requirements

- Laravel 13, Eloquent, SQLite, and Sanctum.
- React 19, TypeScript, Vite, Tailwind CSS 4, React Router, Axios, and Lucide React.
- Three.js, React Three Fiber, Drei, Rapier, Framer Motion, GSAP, Zustand, and Howler.js.
- PHP 8.3–8.5 with PDO, pdo_sqlite, sqlite3, and standard Laravel extensions. Composer 2 is required.
- Node.js 22.13+ on the 22.x line, or Node.js 24+, and npm. The foundation was verified with Node 24 and npm 11.
- A WebGL 2 browser for the 3D preview. The status screen includes a fallback.

## Install

From the project root:

```bash
cd backend
composer install
test -f .env || cp .env.example .env
test -f database/database.sqlite || touch database/database.sqlite
# Generate the key for a new local environment with an empty APP_KEY.
php artisan key:generate
php artisan migrate --seed

cd ../frontend
npm ci --strict-peer-deps
```

For an existing environment with a populated `APP_KEY`, skip key generation. Laravel uses `backend/database/database.sqlite` by default when `DB_CONNECTION=sqlite`. The local environment uses file sessions, file cache, a synchronous queue, and a single local log. The local database and environment are ignored by Git.

The frontend defaults to `VITE_API_BASE_URL=/api/v1`. Copy `frontend/.env.example` to `frontend/.env.local` if you need to configure it explicitly.

## Run locally

Run these in separate terminals from the project root.

```bash
cd backend
php artisan serve --host=127.0.0.1 --port=8000
```

```bash
cd frontend
npm run dev
```

| Service | URL |
| --- | --- |
| Christmas landing page | http://localhost:5173 |
| Development screen and WebGL preview | http://localhost:5173/development |
| Laravel backend | http://127.0.0.1:8000 |
| Direct health check | http://127.0.0.1:8000/api/v1/health |
| Proxied health check | http://localhost:5173/api/v1/health |

Vite forwards `/api` and `/sanctum/csrf-cookie` to Laravel locally. A production host can serve the frontend build and route both paths to Laravel on the same origin. Serve the frontend entry document for frontend routes to enable client-side routing.

## Health API

`GET /api/v1/health` runs a SQLite query. HTTP 200 returns the app name, API version, healthy status, and connected database status. HTTP 503 returns the same envelope with `success: false`, `status: unhealthy`, and `database: unavailable`.

## Mission catalog API

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/v1/missions` | Five seeded missions ordered by position. |
| GET | `/api/v1/missions/{slug}` | One mission selected by slug, or HTTP 404. |

Both endpoints return a `data` wrapper. A mission contains `slug`, `position`, `title`, and `fragment_code`. Try `/api/v1/missions/lantern-trail` from either development server. The seed is repeatable and creates only catalog records.

## Play as a guest

Open the landing page and select **Begin as guest**. The API creates or resumes the browser’s guest session and opens `/journey`. The guest cookie lasts 30 days from issuance in the same browser. A new browser or cleared cookies require a new guest entry. After verifying the session, the journey route loads the 3D Christmas village. Use WASD, the arrow keys, or the on-screen directional pad to move the elf relative to the active view. **Follow elf** tracks the character while you walk. The viewpoint controls show the village square and five mission locations. On compact screens, select a viewpoint from the menu. In touch landscape, the directional pad sits next to the village. **Reset elf position** returns the elf to the entrance and restores the follow camera. Buildings, props, and the village boundary block movement. A WebGL 2 browser is required to render the village. The engine offers a retry if WebGL fails to start or the context is interrupted.

To ride the Christmas train, walk from the village entrance toward the gold marker at Christmas Station. Select **Board Christmas train** while it is stopped, then **Get off at station** when it returns. The **Christmas railway** viewpoint follows the train from outside the carriage.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/v1/guest/session` | Returns the guest session start time, or HTTP 404 when no session is available. |
| POST | `/api/v1/guest/session` | Creates a session (HTTP 201) or resumes the current one (HTTP 200). |

Both successful responses use `{"data":{"started_at":"..."}}`. Initialize CSRF through `/sanctum/csrf-cookie` before sending the POST request. The server identifies guests using a separate encrypted, HttpOnly cookie.

## Play missions and restore the star

Open **Missions and star fragments** in the guest journey. Play Lantern Trail, Frozen Chimes, Workshop Rescue, Sleigh Run, and Bell Tower. Each solved mission unlocks a glowing crystal at its village landmark. Walk the elf into the crystal to collect it. Mission completions and fragment pickups persist in the guest session.

After completing all five missions and collecting all five fragments, select **Restore the star** above the village viewport. The fragments reunite over the plaza with snowfall, fireworks, and warmer village lighting. You can skip or replay the cinematic. Reduced-motion mode goes directly to the restored village.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/v1/guest/fragments` | Returns mission completion, collection timestamps, and the restoration timestamp. |
| PUT | `/api/v1/guest/missions/{slug}/completion` | Validates the ordered `moves` array for a mission and saves its completion. |
| PUT | `/api/v1/guest/fragments/{slug}` | Records a pickup after the corresponding mission is complete. |
| PUT | `/api/v1/guest/star/restoration` | Saves restoration after all five missions and pickups are complete. |

The endpoints use the guest cookie, and writes require CSRF protection. Repeated successful writes keep their original timestamps. Fragments collected in Phase 09 carry forward.

## Music and sound

Choose **Enable sound** in the village to start the original *Winter Lanterns* loop and enable footsteps, mission and pickup cues, restoration, and fireworks. The volume preference survives reload. Each visit starts silent until you enable sound. Audio pauses in a hidden tab and stops when you leave the village.

## Leaderboard and Christmas greetings

After restoring the star, you can publish your result under a display name. The [leaderboard](http://localhost:5173/leaderboard) shows the 50 fastest published times from guest entry to restoration. The server measures elapsed time, including time away from the village during the guest session. Updating the display name keeps the same result.

Create a Christmas card with a recipient, sender, and message, then copy its link. Anyone with the link can open the card in another browser without a guest session. Cards are unlisted.

| Method | Endpoint | Result |
| --- | --- | --- |
| GET | `/api/v1/leaderboard` | Lists ranked display names and elapsed seconds. |
| PUT | `/api/v1/guest/leaderboard` | Publishes or renames the restored guest’s result. |
| POST | `/api/v1/guest/greetings` | Creates a card from `sender`, `recipient`, and `message`. |
| GET | `/api/v1/greetings/{id}` | Reads a greeting by its share token. |

## Administrator sign-in

Run the migration and provision an administrator from the backend directory.

```bash
php artisan migrate
php artisan admin:create
```

The command prompts for a name, email, and hidden password with confirmation. It creates a new account and rejects an email already in use. Open [localhost:5173/admin](http://localhost:5173/admin) to sign in and view game analytics. Public game APIs remain available to guests.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/sanctum/csrf-cookie` | Initialize the browser CSRF cookie. |
| POST | `/api/v1/admin/session` | Sign in with email and password. |
| GET | `/api/v1/admin/session` | Return the signed-in administrator’s name and email. |
| DELETE | `/api/v1/admin/session` | End the server-side session. |
| GET | `/api/v1/admin/analytics?days=7` | Return aggregate metrics for 7, 30, or 90 calendar days. |

Authenticated admin routes use Sanctum’s session guard and an administrator permission check. The browser sends the CSRF header automatically. Login attempts are limited by email and IP. For deployment, use HTTPS on the shared origin with `APP_DEBUG=false` and `SESSION_SECURE_COOKIE=true`.

### Game analytics

The reporting period includes today in the application timezone (Asia/Kolkata). Event totals count guest starts, restorations, completions, fragment pickups, first leaderboard publications, and greetings by their recorded dates. **Guest progress** includes only sessions that started in the selected period. The activity chart has an expandable daily table, and the mission table shows per-mission completions and pickups.

## Verify

```bash
cd backend
php artisan migrate:status
php artisan route:list
php artisan test

cd ../frontend
npm run lint
npm run build

curl -fsS http://127.0.0.1:8000/api/v1/health
curl -fsS http://localhost:5173/api/v1/health
curl -fsS http://localhost:5173/api/v1/missions
```

Tests use isolated SQLite. The frontend build runs TypeScript checks before Vite bundles the application.

See the [project specification](docs/PROJECT_SPEC.md) and [development progress](docs/DEVELOPMENT_PROGRESS.md) for phase scope and verification.

## Performance verification

Route splitting keeps the game renderer and physics off the landing page. Static scenery batches repeated materials, and compact screens cap the canvas at a device pixel ratio of 1. In headless Chrome with software WebGL, the median draw calls per frame in the default follow view dropped from 225 to 64 at 1440 × 900 and from 149 to 56 at 390 × 844. The initial JavaScript fell from 161.79 to 106.83 kB gzip. These measurements use emulated viewports.

The WebGL and Rapier bundles remain lazy-loaded. Run `npm run build` to produce `frontend/dist`. The production build was smoke-tested locally with Laravel on the same origin.
