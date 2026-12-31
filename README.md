# DestinationTracker

A travel log. Save the places you have been, or want to go, and see them all on one map.

**[Open the live demo](https://nuxt-travel-log-alpha-three.vercel.app)** and sign in with GitHub or Google.

## What it does

- Add a place by searching for it, clicking the map or dragging a pin
- Log each visit with dates and notes, and edit or delete them later
- See visited places and the ones still to see on one map, with search and filters
- Count the days you have travelled
- Sign in with GitHub or Google, or look around the public demo at `/demo`
- Light and dark themes

Each user sees only their own places.

## Built with

Nuxt 4, Vue 3 and TypeScript, with Pinia for state, Tailwind CSS and daisyUI for styling, and Leaflet for maps. The API runs on Nitro and
stores data in Turso (SQLite) through Drizzle ORM. Better Auth handles sign-in.

Map tiles come from OpenStreetMap, and place search from its Nominatim service. Both are free with
[usage limits](https://operations.osmfoundation.org/policies/nominatim/), which suit a small site. Search only runs when asked, never while typing.

## Run it locally

You need Node.js 22.12 or newer, pnpm and the [Turso CLI](https://docs.turso.tech/cli/installation).

1. Install the packages. The install step checks your settings, so create a `.env` file first:

   | Name                                                 | Value                                          |
   | ---------------------------------------------------- | ---------------------------------------------- |
   | `TURSO_DATABASE_URL`                                 | `http://127.0.0.1:8080` for the local database |
   | `TURSO_AUTH_TOKEN`                                   | Only needed outside development                |
   | `BETTER_AUTH_SECRET`                                 | Any long random text                           |
   | `BETTER_AUTH_URL`                                    | `http://localhost:3000`                        |
   | `AUTH_GITHUB_CLIENT_ID`, `AUTH_GITHUB_CLIENT_SECRET` | From a GitHub OAuth app                        |
   | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`           | From a Google OAuth client                     |

   ```bash
   pnpm install
   ```

2. Start the app and the local database:

   ```bash
   pnpm dev
   ```

3. In a second terminal, create the tables:

   ```bash
   pnpm exec drizzle-kit migrate
   ```

Then open http://localhost:3000.

## Checks

| Command          | What it does                               |
| ---------------- | ------------------------------------------ |
| `pnpm lint`      | Checks code style                          |
| `pnpm typecheck` | Checks types                               |
| `pnpm test`      | Tests the API against a temporary database |

GitHub Actions runs all three on every push to `main`.

## How it is organised

| Folder    | Contents                                             |
| --------- | ---------------------------------------------------- |
| `app/`    | Pages, layouts and components                        |
| `stores/` | Pinia stores for the session and the locations       |
| `server/` | API routes and the middleware that reads the session |
| `lib/`    | Database schema, queries, sign-in and settings       |
| `tests/`  | API tests                                            |
