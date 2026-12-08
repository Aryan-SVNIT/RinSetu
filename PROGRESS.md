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

## Phase 01B — complete, 8 December 2026

Added a reusable responsive application shell with a forest green sidebar, white header, warm ivory page background, and mobile navigation drawer. Navigation entries come from a central configuration and display a future-phase message when selected; no routing, authentication, dashboard behavior, or business logic was added. The existing Design Preview remains rendered inside the shell, with its original theme tokens and backend health check preserved. No backend files changed.

| Files | Change |
| --- | --- |
| frontend/src/components/layout/AppLayout.tsx | Composes header, sidebar, page content, navigation message, and mobile drawer keyboard behavior |
| frontend/src/components/layout/AppHeader.tsx | Responsive header and keyboard-accessible mobile menu control |
| frontend/src/components/layout/Sidebar.tsx | Desktop navigation and responsive drawer with close button and backdrop |
| frontend/src/config/navigation.ts | Central list of placeholder navigation items and icons |
| frontend/src/App.tsx | Renders the existing Design Preview inside AppLayout |
| frontend/src/styles/theme.css | Adds shell-specific forest green, warm ivory, and white tokens while retaining existing tokens |
| README.md, PROGRESS.md | Documented the shell, placeholders, implementation status, and checks |

| Check | Observed result |
| --- | --- |
| npm ci | Installed dependencies from the existing lockfile; npm reported 0 vulnerabilities |
| npm run build | Passed TypeScript checking and Vite production bundling |
| Available npm scripts | Only `dev` and `build`; there is no separate test or lint script |
| Browser interaction / physical-device review | Not performed; the drawer and responsive layout were not manually exercised in a browser |

### Phase 01B visual refinement — complete, 8 December 2026

Refined the Phase 01B shell to use the approved RinSetu palette exactly: forest green `#102C28`, secondary green `#245747`, warm ivory `#F7F8F4`, white `#FFFFFF`, and soft lime `#D5E9BD`. The sidebar, header, page spacing, typography and shared Button, Card and Badge styles now use a quieter, more consistent visual system. Desktop keeps labeled navigation, tablet uses a compact icon rail, and mobile keeps the accessible drawer. Removed the duplicate brand header inside the Design Preview while preserving its palette, typography, badges, buttons and live health status.

| Check | Observed result |
| --- | --- |
| Frontend production build | `npm run build` passed TypeScript checking and Vite bundling |
| Chrome responsive review | Captured and inspected 1440×1200 desktop, 900×1200 tablet and 390×844 mobile layouts; document width did not exceed the viewport at any size |
| Mobile navigation | Chrome keyboard input activated the menu, focus entered the drawer, Tab advanced through navigation, and Escape closed the drawer and returned focus to the menu button |
| Placeholder navigation | Clicking Overview displayed “Overview will be available in a future phase.” and closed the drawer |
| Live health endpoint | GET `/api/health` returned `{"status":"ok"}`; the browser preview displayed Connected |
| Backend endpoint test | 1 test passed; Starlette emitted the existing HTTPX deprecation warning |
| Whitespace check | `git diff --check` passed |
| Physical devices and other browsers | Not tested |

## Pending phases

Routing, dashboard features, authentication, database and business features remain pending.
