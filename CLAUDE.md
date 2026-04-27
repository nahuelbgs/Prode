# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start Vite dev server at http://localhost:5173
npm run build    # Production build → dist/
npm run preview  # Preview production build locally
npm run lint     # ESLint (flat config, ESLint 9)
```

No test runner is configured.

## Architecture

React 19 SPA built with Vite. All persistence is currently **localStorage only** — there is no backend.

**State management:** `src/App.jsx` is the root — it owns all app state (current user, active tab, matches, predictions) and passes props down. There is no global state library.

**Service layer** (`src/services/`) abstracts data access:
- `matchService.js` — `getMatches()`, `getPredictions(user)`, `savePrediction(user, matchId, goalsA, goalsB)`, `getLeaderboard()`
- `authService.js` — login/logout, session via `prode_session` in localStorage

All service functions use async/await. To connect a real backend, replace only the service function bodies — no component code needs to change.

**Scoring logic** (`src/utils/scoring.js`) is pure and framework-independent:
- 3 pts: exact scoreline
- 1 pt: correct winner/draw (wrong score)
- 0 pts: wrong result

**localStorage keys:**
- `prode_users` — JSON array of all usernames
- `prode_session` — currently logged-in username
- `prode_predictions_{username}` — JSON object mapping `matchId → { goalsA, goalsB, savedAt }`

**Match data** is hardcoded in `src/data/matches.json` (36 group-stage fixtures, some with `scoreA`/`scoreB` populated to simulate played matches).

## Styling

CSS Modules (`.module.css` per component). Dark theme is global in `src/index.css`. No CSS-in-JS.

## Key conventions

- JavaScript (JSX), not TypeScript
- UI text is in Spanish; code identifiers/comments are in English
- Flags loaded via `src/utils/flags.js` which maps country names to flagcdn.com URLs
