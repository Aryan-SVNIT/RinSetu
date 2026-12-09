# RinSetu (ऋणसेतु) progress

## Phase 00 — complete, 8 December 2026

Working features include the React welcome page, the FastAPI health endpoint, local CORS, and browser-visible connection status. Mock features and customer records: none.

| Check on Windows | Observed result |
| --- | --- |
| Environment | Node 24.19.0, npm 11.17.0, Python 3.14.6 and Git 2.55.0.windows.4 available |
| Backend startup | Uvicorn served on 127.0.0.1:8000 using the project virtual environment |
| Live health request | HTTP 200, JSON body `{"status":"ok"}`, allowed origin echoed for http://127.0.0.1:5173 |
| Automated endpoint test | 1 test passed using unittest discovery |
| Frontend startup | Vite served on 127.0.0.1:5173 |
| Browser integration | Chrome rendered Running and Connected with Uvicorn up, then Running and Disconnected on a fresh load with Uvicorn stopped |
| Production build | TypeScript and Vite passed, emitting HTML, CSS and JS in frontend/dist |

## Known issues and verification limits

- The installed Starlette TestClient warns that its HTTPX integration is deprecated. The test passes.
- npm reported an unapproved esbuild install script. The installed native binaries supported both verified Vite commands on Windows.
- Linux/macOS instructions are provided but were not executed on this Windows machine.
- Status is checked once per page load. Refresh after starting or stopping the backend.

## Phase 01A — complete, 8 December 2026

Implemented a responsive design preview, Tailwind v4 theme, accessible button states and status badges, and a shared card. The health display uses the real Phase 00 endpoint. Buttons and labeled badges in the component preview are illustrative. No customer data or business operations are involved.

| Files | Change |
| --- | --- |
| frontend/package.json, frontend/package-lock.json | Added lucide-react 1.89.0, the only new dependency |
| src/App.tsx, src/main.tsx (under frontend) | Render the preview and import the theme |
| src/pages/DesignPreview.tsx | Branding, palette, type samples, live status, and component examples |
| src/components/ui/{Button,Card,Badge}.tsx | Three typed, reusable UI components |
| src/services/health.ts, src/hooks/useBackendHealth.ts | Extracted HTTP request and React lifecycle from App |
| src/styles/theme.css | Replaces src/styles.css with the v4 theme, typography and base styling |
| src/{assets,components/layout,types,utils}/.gitkeep | Track reserved directories |
| README.md, PROGRESS.md | Updated the architecture guide and verification record |

| Windows verification | Observed result |
| --- | --- |
| Phase 00 baseline | Production build passed, one backend test passed, and Chrome showed Connected and Disconnected as Uvicorn started and stopped |
| Phase 01A type check and build | Standalone tsc --noEmit and npm run build passed |
| Browser health check | Disconnected with the API stopped, Connected after starting Uvicorn and loading the page |
| Responsive layout | Chrome at 375 and 1440 CSS pixels showed no horizontal overflow. Typography and badge cards stacked at 375 and shared a row at 1440 |
| Tailwind and components | Browser computed styles matched all ten palette colors, white cards with 16px corners, and four distinct badge text colors |
| Button interactions | Each enabled variant updated the message, disabled and loading controls blocked clicks, loading exposed aria-busy, and keyboard Tab displayed a 2px outline |
| Lint | No lint configuration or script. Skipped |

Verification used headless desktop Chrome with emulated viewport widths. Physical mobile devices and other browsers were not tested. Sandbox permissions were needed for npm registry access, project writes, and Vite temporary files. The Phase 00 dependency warnings above still apply.

## Branding update

Adopted RinSetu (ऋणसेतु) and the tagline “Smarter Recovery. Stronger Trust.” across the interface, application metadata, package metadata, and project documentation.

Verification passed on Windows. The existing health endpoint test passed (1 test), and the frontend production build completed TypeScript checking and Vite bundling. The source search found only two previous-name references, both documenting the physical workspace directory in README.md.

## Phase 01B — complete

The workspace now uses a responsive navy sidebar, white header, native modal drawer and preview card. Nine grouped navigation buttons update local React state. Backend connection status is live. Notifications and Demo Manager are display-only. The Phase 01A preview remains available through the development-only query parameter documented in README.md.

| File | Purpose |
| --- | --- |
| frontend/src/config/navigation.ts | Central typed labels, future paths and Lucide icons |
| frontend/src/components/layout/AppLayout.tsx | Layout composition, sidebar and drawer state, skip link and scroll regions |
| frontend/src/components/layout/Sidebar.tsx | Shared bilingual navigation, current selection, compact mode and package version |
| frontend/src/components/layout/Header.tsx | Section title, responsive navigation toggles and placeholders |
| frontend/src/components/layout/MobileDrawer.tsx | Modal focus management, dismissal, scroll lock and breakpoint cleanup |
| frontend/src/App.tsx | Selected workspace, live health card and development preview selection |
| README.md and PROGRESS.md | Access instructions, manual checks and verification record |

No dependencies added. No backend changes.

| Verification | Actual result |
| --- | --- |
| Baseline | Existing production build and automated health test (1 test) passed. Headless Chrome verified the Phase 01A preview, sample button and real Connected state |
| Final compiler and build | Standalone TypeScript check and Vite production build passed |
| Automated Chrome viewport checks | 360, 390 and 768 px used the drawer. 1024 and 1440 px used the sidebar. No page or main-content horizontal overflow at the five widths |
| Desktop navigation | Collapse and expand passed. All nine selections updated the active item, title and future-page message while preserving the URL path. The nav scroll region overflowed vertically at a 420 px viewport height |
| Mobile navigation and keyboard | Open, close button, backdrop, selection, Escape, Tab/Shift+Tab wrapping, focus return, scroll lock, and mobile-to-desktop resize passed. Skip link focused main at all five widths |
| Preview and backend | Development design preview rendered its Card and Badge examples, enabled button updated feedback and two buttons remained disabled. Live API displayed Connected. A browser-blocked health request displayed Disconnected, then reloading with the request enabled restored Connected |
| Console | No new errors during normal navigation. The existing favicon.ico request still returns 404 |
| Verification limits | ESLint is unconfigured. Browser tests used desktop Chrome with emulated widths. Physical-device, screen-reader and manual cross-browser checks were not performed |

## Phase 01C — complete

URL-based navigation, case detail paths, standalone placeholders and 404 recovery are implemented. TypeScript, the production build, the existing health test and browser routing checks passed. See [frontend progress](docs/FRONTEND_PROGRESS.md) for files, verification and limitations.

## Phase 01D — complete

Reusable frontend components, interaction examples and Indian numeric/date formatters are available. Five formatter tests, the existing health test, TypeScript, production build and browser interaction checks passed. See [frontend progress](docs/FRONTEND_PROGRESS.md) for coverage and limitations.

## Phase 01E — complete

The manager dashboard and read-only case details use a shared deterministic demo portfolio. Both reporting cohorts reconcile. All 11 frontend tests, the existing health test, TypeScript, and the production build passed. See [frontend progress](docs/FRONTEND_PROGRESS.md) for the browser checks and limitations.

## Phase 01F — complete

Frontend verification passed at six viewport widths. Lint, TypeScript, 11 frontend tests, the backend health test and production build passed. See [QA results](docs/FRONTEND_PROGRESS.md) and [frontend handover](docs/FRONTEND_HANDOVER.md).

## Phase 02B database test maintenance

On 9 December 2026, an inaccessible shared pytest temporary directory on Windows caused ten setup errors. Each database test now gets its own automatically cleaned temporary directory. All 11 backend tests passed on a standard run and again with an unusable pytest temporary root and the cache plugin disabled. The standard run reported a local pytest cache write warning and a Starlette TestClient deprecation warning. See [backend progress](docs/BACKEND_PROGRESS.md) for the Phase 02B implementation record.

## Phase 02C — complete

Installed the initial SQLite schema for 15 foundation tables. All 26 backend tests passed, including rollback and reapplication of the migration on a disposable database. The development database is empty at revision `02c_0001`. See [backend progress](docs/BACKEND_PROGRESS.md) for files and verification.

## Phase 02D — complete

The development SQLite database contains 1,072 synthetic records across the 15 foundation tables. The repeat run inserted zero rows. All 30 backend tests passed on Windows. The [backend progress record](docs/BACKEND_PROGRESS.md) lists the dataset, balances and verification.

## Phase 02E — complete

Six opt-in, loopback-only GET routes expose the synthetic portfolio. The default report reconciled to 85,575,000 paise original and 20,492,500 recovered. All 52 backend tests passed on Windows. Live HTTP verification covered both health endpoints, the six read routes and all three documentation URLs. See [backend progress](docs/BACKEND_PROGRESS.md) for implementation and verification details.

## Phase 02F — complete

Verified Phase 02 from a fresh SQLite database through a real Vite-to-FastAPI browser request. All 58 backend tests and 11 frontend tests passed. Frontend lint, TypeScript and the production build passed. The [backend handover](docs/BACKEND_HANDOVER.md) records commands, sample responses, reporting units and operational limits.

## Pending work

Phase 03 authentication and authorization await separate approval. The React portfolio still uses its own demo fixture. Frontend business-screen integration and teammate sign-off remain pending.

Authentication and integration with real portfolio, payment and reporting APIs remain pending.
