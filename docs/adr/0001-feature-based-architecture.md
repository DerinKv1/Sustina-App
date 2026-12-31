# ADR-0001: Feature-Based Architecture, Alias Contract, and Runtime Boundaries

- **Status:** Accepted
- **Date:** 2026-12-31

## Context

`Sustina-App` was reorganized from `Sustina-MVP` into a modular React + TypeScript + Vite application (`c7d7f40`, `fc9bcf0`) while preserving existing Turkish UI behavior, design tokens, and Motion choreography. Without an explicit architectural record, future contributors and AI agents risk breaking non-obvious boundaries—particularly the server middleware import path, the isolated chart primitives library, client-only demo persistence, and the Node test runner configuration.

*Note on documentation drift outside this ADR's scope:* `docs/DESIGN.md:49,106`, `docs/UX-CONTRACT.md:10`, and `components.json:8,14-18` still reference pre-refactor paths (such as `src/index.css`, `src/components/common/Reveal.tsx`, and `@/src/*` aliases), and `docs/UX-CONTRACT.md:12` uses the bare filename `LossSourcesPage.tsx` without its directory. Those files are intentionally left unchanged here.

## Decision

1. **Feature-based source layout (`src/app/`, `src/features/`, `src/shared/`, `server/`):**
   - `src/app/` holds the app shell, route dispatcher, and global state (`App.tsx`, `AppContext.tsx`, `main.tsx`).
   - `src/features/<feature>/` organizes the seven product domains: `by-product-market`, `loss-sources`, `reports`, `settings`, `stations-shifts`, `today`, and `trends`.
   - In `src/app/App.tsx:6-14`, `TodayPage`, `ByProductMarketPage`, and `StationsShiftsPage` are eagerly imported; `LossSourcesPage`, `TrendsPage`, `ReportsPage`, and `SettingsPage` are code-split via `React.lazy`.
   - `src/shared/` holds cross-feature modules (`charts/`, `components/`, `data/`, `layout/`, `lib/`, `services/`, `types/`).
   - `server/` holds Vite middleware code (`server/companySuggestions.ts`) loaded only in the Node/Vite server context.

2. **`@/*` path alias and the `server/` relative-import exception:**
   - `@/*` maps to `./src/*` in both `tsconfig.json:19-23` and `vite.config.ts:18-20` (with `allowImportingTsExtensions: true` in `tsconfig.json:24`). Frontend code and `tsx` tests import via `@/app/...`, `@/features/...`, and `@/shared/...`.
   - **Exception:** `vite.config.ts:4` loads `server/companySuggestions.ts` outside the frontend alias resolution pipeline. Therefore, `server/companySuggestions.ts:4-5` must use relative `.ts` imports (`../src/features/by-product-market/data/byProductDemo.ts` and `byProductCompanies.ts`). Both imported data modules must remain browser-free and free of runtime `@/` imports (`byProductDemo.ts:1` uses `import type` only; `byProductCompanies.ts` has zero imports).

3. **Server-side secret boundary for AI company suggestions:**
   - `server/companySuggestions.ts:57-62` registers Vite middleware (`configureServer` and `configurePreviewServer`) at `POST /api/byproduct/company-suggestions`.
   - The handler checks `Origin` against `Host` when an `Origin` header is present (`if (origin && ...)` at `server/companySuggestions.ts:20-23`; requests without `Origin` pass), enforces a 10-second Gemini request timeout (`timeout: 10000`, line 10), keeps `GEMINI_API_KEY` (and `GEMINI_MODEL`, defaulting to `'gemini-flash-latest'` in `vite.config.ts:12-15`) strictly server-side, and validates returned IDs against `COMPANY_CATALOG` via `validCompanyIds` (line 50).
   - When `GEMINI_API_KEY` is absent, equals `'MY_GEMINI_API_KEY'`, or fails at runtime, the endpoint deterministically falls back to catalog order (`{ ids, method: 'catalog' }`, lines 8-11, 28-29, 52-54). If Gemini returns valid JSON containing only unknown or empty IDs, the endpoint returns `{ ids: [], method: 'ai' }` (lines 50-51).

4. **Isolated chart primitives (`src/shared/charts/`):**
   - `src/shared/charts/` contains **115** visualization primitives consumed via `@/shared/charts/*` by 10 non-chart wrapper/page modules. Feature refactors treat this directory as an untouched black-box library boundary.

5. **Styling and Motion conventions:**
   - Tailwind CSS v4 (`@tailwindcss/vite`) loads the `Canlı Zümrüt` CSS custom properties and `@theme inline` tokens from `src/styles/index.css:3-111`.
   - Route transitions use `motion/react` wrapped in `<MotionConfig reducedMotion="user">` (`src/app/App.tsx:98`).
   - Scroll- and tab-panel reveals use `src/shared/components/Reveal.tsx` (`data-reveal`, `data-in-view`) and `[data-reveal-panel]:not([hidden])` CSS rules in `src/styles/index.css:216-218`.

6. **Firebase Auth vs. demo-data boundary (no Firebase demo mode):**
   - There is **no Firebase demo mode**. `src/shared/services/googleAuth.ts:10-14` eagerly initializes Firebase from the tracked `firebase-applet-config.json` (client configuration, not server secrets).
   - Google Workspace OAuth access tokens (`cachedAccessToken`, `src/shared/services/googleAuth.ts:37-39`) are held strictly in memory and are never persisted to `localStorage` or `sessionStorage`, while Firebase Auth's `getAuth(app)` (`line 14`) uses default browser persistence for the Firebase user session.
   - Demo/rehearsal mode applies strictly to operational/analytics/market datasets (`mockData.ts`, `lossAnalytics.ts`, `byProductDemo.ts`) and browser-local persistence (`sustina-pilot:v1:*` in `byProductPilot.ts:56`; `sustina_reports` and `sustina_notif_prefs` in `AppContext.tsx:120,129,142,151`).

7. **Testing convention (`node:test` + `tsx --test`):**
   - Tests use Node's built-in `node:test` and `node:assert/strict` executed via `tsx --test` (`package.json:13`, using the quoted glob convention `tsx --test "src/**/*.test.ts"` introduced alongside Ticket `#5`). No Jest or Vitest dependency is added.
   - Because `tsconfig.json:7` restricts global `"types"` to `["vite/client"]`, every `*.test.ts` file under `src/` must begin with `/// <reference types="node" />` (see `src/shared/data/lossAnalytics.test.ts:1`).

## Alternatives Considered

- **Single flat `src/components/` + `src/pages/` layout (legacy):** Rejected because grouping domain data, sub-components, and page coordinators by feature lowers blast radius and makes module ownership clear for contributors and agents.
- **Sharing `@/` aliases into `server/` via custom loader:** Rejected to avoid extra runtime tooling; keeping two tiny shared data modules free of runtime `@/` imports is simpler and matches Vite's config loading model.
- **Adding Jest or Vitest:** Rejected because `node:test` + `tsx` runs pure domain tests with zero additional dependencies or configuration.
- **Inlining Gemini calls in the browser:** Rejected to protect `GEMINI_API_KEY` and enforce server-side validation and deterministic fallback.

## Consequences

- **Positive:** Clear feature boundaries, smaller change blast radius, no leaked server API keys, zero extra test-runner dependencies, and untouched 115-file chart primitives library.
- **Trade-offs:**
  - `server/companySuggestions.ts` cannot use `@/` aliases, and `byProductDemo.ts` / `byProductCompanies.ts` must stay free of browser globals and runtime `@/` imports.
  - Because `tsconfig.json` excludes Node global types, every test file under `src/` needs `/// <reference types="node" />`.
  - The test script quotes `"src/**/*.test.ts"` (`tsx --test "src/**/*.test.ts"`, introduced alongside Ticket `#5`) so POSIX `sh` passes the glob to `tsx` instead of expanding only depth-1 matches and silently dropping nested test files.
  - `vite.config.ts:25,27` keeps `DISABLE_HMR` support intact for agent-edited environments.
- **Constraints:**
  - Because `tsconfig.json` has no `include`/`exclude` and enables `"allowJs": true` (line 17), `npm run typecheck` (`tsc --noEmit`) checks the whole repo (`src/`, `server/companySuggestions.ts`, `vite.config.ts`, `firebase-applet-config.json`, and any built JS under `dist/` if present), whereas only `npm run test` is limited to `src/**/*.test.ts` and excludes `server/` unless explicitly configured.
  - Do not modify `src/shared/charts/` during feature refactors, and never commit real server secrets or copy values from `firebase-applet-config.json` into docs.
