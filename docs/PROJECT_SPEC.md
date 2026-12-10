# The Last Star project specification

## Concept and gameplay

The Christmas star has shattered into five fragments, leaving a magical snowy village in darkness. The player takes the role of a Christmas elf, explores the village, and undertakes five distinct missions or mini-games to recover the fragments. Reconstructing the star restores the village’s light and triggers a cinematic Christmas celebration.

The final browser experience includes desktop and mobile controls, collision and physics, snowfall, particles, fireworks, music and sound, progress tracking, a global leaderboard, and personalised shareable Christmas greetings.

## Visual direction

Use midnight navy and deep winter blue for the village at night. Champagne gold draws attention to the star and restored light. Snow white supports readable typography and winter imagery, while Christmas green and red provide secondary accents. Use editorial typography for the cinematic landing page. Respect reduced-motion preferences and keep the experience usable across screen sizes.

## Architecture

React and TypeScript provide the UI and routes. Game modules own the world, player, controls, missions, collectibles, and physics. Three.js and React Three Fiber provide rendering, Drei supplies scene utilities, and Rapier provides physics. Framer Motion and GSAP handle animation. Howler.js handles audio. Zustand is available when shared application, game, player, or audio state is needed.

Laravel provides a versioned REST API under `/api/v1`. Controllers handle HTTP responses, with request validation and services introduced as their responsibilities arise. Eloquent manages persisted data. Local development uses SQLite. Axios provides a central client and the browser accesses the API through the same origin.

## Three.js engine foundation

The guest journey loads the game canvas after Laravel verifies the guest session. The canvas manages renderer lifecycle, pixel density, and a perspective follow camera with fixed inspection views. The world module defines the Christmas village, its lighting and fog, and the procedural geometry for buildings, terrain, and landmarks. Animation pauses when the tab is hidden and renders on demand when reduced motion is requested. The development star preview shares the procedural star mesh with the game.

The village square connects to the Lantern Trail, the Frozen Chimes pond, the workshop, the sleigh station, and the bell tower. Each has a fixed viewpoint for inspection. The guest elf moves with WASD, arrow keys, or an on-screen directional pad. Movement is relative to the active viewpoint. A 60 Hz Rapier simulation resolves the elf capsule against the terrain, buildings, props, trees, and village boundary. The elf stays grounded and can step onto low surfaces. The follow camera uses a sphere cast against solid scene geometry to shorten its distance when obstructed. Reduced motion disables camera smoothing and the walk cycle while preserving control.

## Game data

The mission catalog reserves five ordered slots. Each slot has a stable slug and a unique fragment code. The seeded mission titles and fragment names are provisional. The public API provides list and detail reads at `/api/v1/missions`.

Game sessions use server-generated UUIDs as identifiers. A progress row belongs to one session and one mission, with separate timestamps for mission completion and fragment collection. A unique constraint prevents duplicate progress for the same mission in one session. Deleting a session removes its progress. Mission deletion is restricted while progress references it.

The guest API issues a server-side session and stores its identifier in an encrypted, HttpOnly browser cookie. Server-side ownership checks use this cookie. Five Rapier proximity sensors trigger client pickup requests. The server records each guest’s first pickup in `mission_progress.fragment_collected_at`, preserving existing mission completion. The server validates mission attempts before an uncollected fragment can be awarded. The five challenges cover lantern sequencing, chime memory, gift sorting, sleigh lane selection, and clock-dial alignment. Once all required missions and pickups are saved, restoration records its own timestamp and unlocks the reconstruction cinematic. The village stays lit after reload. The cinematic can be skipped or replayed and respects reduced motion.

## Public player access

Players enter as guests without email, passwords, or compulsory registration. Later phases will issue server-side game session identifiers for progress, mission completion, fragment collection, and leaderboard entries.

## Village audio and sharing

The village offers opt-in Howler playback with a looped original score, movement and milestone cues, a master volume, and pause on hidden tabs. The volume preference is stored in the browser.

Restored guests can publish one leaderboard result under a chosen display name. Rankings use elapsed seconds between server-recorded guest entry and restoration, with earlier finishes breaking time ties. Restored guests can also create unlisted greeting cards with a sender, recipient, and personalised message. Share links contain random card tokens and can be opened without a guest session.

## Administrator access

Administrators sign in at `/admin` with a server-side session backed by Laravel and Sanctum. The administrator permission check reads the explicit `is_admin` flag, which defaults to false. The interactive `admin:create` command provisions accounts, and login is rate limited and CSRF protected. The protected dashboard shows aggregate game activity, guest progress, and mission performance across 7-, 30-, and 90-day reporting periods. The analytics endpoint uses existing gameplay timestamps and returns counts without player identities or greeting contents.

## Roadmap

1. Phase 01 — Project Foundation and Setup.
2. Phase 02 — Database Architecture and REST API.
3. Phase 03 — Secure Admin Authentication.
4. Phase 04 — Christmas Landing Page and Guest Player Entry.
5. Phase 05 — Three.js Game Engine Foundation.
6. Phase 06 — Complete 3D Christmas Village.
7. Phase 07 — Character and Movement Controls.
8. Phase 08 — Camera, Collision and Physics.
9. Phase 09 — Star Fragment Collection System.
10. Phase 10 — Five Missions and Mini-Games.
11. Phase 11 — Cinematic Effects and Final Celebration.
12. Phase 12 — Music and Sound Effects.
13. Phase 13 — Leaderboard and Personalised Greetings.
14. Phase 14 — Admin Dashboard and Analytics.
15. Phase 15 — Testing, Performance, Mobile Optimisation and Deployment.
