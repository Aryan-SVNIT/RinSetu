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

## Phase 02A — complete, 8 December 2026

Replaced the Design Preview as the main screen with a Recovery Overview built only from synthetic fixture data. The recovery rate is calculated as month-to-date recovered amount divided by the amount due this month (₹74,60,000 ÷ ₹1,09,06,000 = 68.4%). Seven synthetic daily collection points total ₹8,82,000. Five fictional cases appear in the sample list; the priority follow-ups refer to three of those same case IDs. None of the dashboard values or records come from a backend API, and no calls, payments or customer actions are performed. The existing Design Preview remains in the source unchanged. The header continues to use the existing backend health hook and `/api/health` endpoint.

| Files | Change |
| --- | --- |
| frontend/src/types/recovery.ts | Defines typed KPI, collection, follow-up and recovery-case shapes |
| frontend/src/data/demoRecovery.ts | Stores all fictional dashboard metrics and records in one fixture |
| frontend/src/utils/formatCurrency.ts | Formats exact and compact Indian rupee amounts |
| frontend/src/pages/RecoveryOverview.tsx | Arranges the page heading, demo label, metrics and dashboard sections |
| frontend/src/components/dashboard/KpiCard.tsx | Renders one summary metric with supporting context |
| frontend/src/components/dashboard/CollectionTrendChart.tsx | Draws the seven-day collection trend with accessible inline SVG |
| frontend/src/components/dashboard/PriorityFollowUps.tsx | Shows read-only synthetic review cues linked to sample cases |
| frontend/src/components/dashboard/RecoveryCasesTable.tsx | Shows a wide-screen table and readable case cards below wide-desktop widths |
| frontend/src/App.tsx | Mounts Recovery Overview in the existing AppLayout; DesignPreview is preserved |
| frontend/src/components/layout/AppHeader.tsx | Updates the workspace label and exposes health using the existing hook |
| frontend/src/config/navigation.ts, frontend/src/components/layout/Sidebar.tsx | Marks Overview as the current screen; other navigation remains placeholder-only |
| README.md, PROGRESS.md | Documented demo data, metric definition, architecture, implementation and verification |

| Check | Observed result |
| --- | --- |
| Frontend production build | `npm run build` passed TypeScript checking and Vite bundling |
| Chrome layout review | Inspected desktop 1440×1200, tablet 900×1200 and mobile 390×844 screenshots; also inspected 320px mobile and checked 1024px and 1280px breakpoints |
| Responsive width and case presentation | Document width did not exceed the viewport at 320, 390, 900, 1024, 1280 or 1440 CSS pixels; table is shown at 1280px and wider, compact case cards below that width |
| Dashboard data and health status | Browser showed the DEMO DATA label and Connected health state; `/api/health` remained the only backend request |
| Backend health test | 1 existing endpoint test passed; Starlette emitted the existing HTTPX deprecation warning |
| Whitespace check | `git diff --check` passed |
| Physical devices and other browsers | Not tested |

## Phase 02B — complete, 8 December 2026

Added a Recovery Cases screen using the existing React, TypeScript, Vite and design system. The Overview and Cases items switch views through local application state; other sidebar entries remain placeholders and no router or dependency was added. Ten fictional records are stored in the existing demo fixture. Search supports customer names and masked account references, while status, priority and overdue filters combine. The Reset control clears every filter. Summary counts are 10 total, 6 overdue, 3 high-priority and 3 requiring follow-up. Follow-up due includes only active records whose next date is on or before the fixed demo date (8 December 2026), excluding Resolved and Closed cases. Case selection opens an accessible read-only side panel on desktop and full-height detail view on narrow screens. No backend API or customer action was added. Recovery Overview metrics and its seven-day trend remain unchanged; DesignPreview remains preserved. No backend files changed.

| Files | Change |
| --- | --- |
| frontend/src/types/recovery.ts | Added account reference, next follow-up date, resolved/closed statuses and filter shape |
| frontend/src/data/demoRecovery.ts | Added fixed demo date and fictional case attributes/records; existing overview values and seven-day trend retained |
| frontend/src/components/cases/CaseFilters.tsx | Search input, three controlled filters and reset control |
| frontend/src/components/cases/RecoveryCasesList.tsx | Desktop case table, narrow-screen cards, empty state and selection control |
| frontend/src/components/cases/SelectedCasePanel.tsx | Keyboard-accessible, read-only case detail drawer |
| frontend/src/pages/RecoveryCasesPage.tsx | Combines demo label, consistent summary counts, filtering and case list |
| frontend/src/App.tsx | Adds simple Overview/Cases view switching |
| frontend/src/components/layout/AppLayout.tsx, frontend/src/components/layout/Sidebar.tsx, frontend/src/config/navigation.ts | Connect Overview and Cases navigation while retaining placeholders for other items |
| README.md, PROGRESS.md | Documented features, demo-only behavior, metric rules and checks |

| Check | Observed result |
| --- | --- |
| Frontend production build | `npm run build` passed TypeScript and Vite production build |
| Backend health test | `python -m unittest discover -s tests -v` passed 1 test; existing Starlette/httpx deprecation warning appeared |
| Whitespace check | `git diff --check` passed |
| Browser search/filter checks | Headless Chrome passed name search, account reference search, status, priority, overdue range, combined filters, reset, and empty-result state |
| Case panel interaction | Headless Chrome opened and closed the detail panel with its close control and Escape on desktop/mobile; focus returned to the case control |
| Responsive layout | Inspected headless Chrome screenshots at 1440px (desktop table), 900px (tablet cards), 390px and 320px (mobile cards); also checked 1280px. No horizontal page overflow at any checked width |
| Overview and health indicator | Browser showed Connected from the existing health hook; network entries showed one `/api/health` request per app load. Direct GET returned `{"status":"ok"}`. Switching back to Overview retained its existing metrics and all seven chart points |
| Physical devices and other browsers | Not tested |

## Phase 02C — complete, 8 December 2026

Added a dedicated, read-only detail view for every selectable recovery case. Supplemental synthetic loan details live separately from the case list and dashboard fixture and use the same ten case IDs. Financial values use the stated simplified principal-only rule: original principal equals recovered-to-date plus the existing outstanding balance; this is not real bank loan accounting. Each synthetic payment event reconciles with the recovered-to-date figure. Activity events render in chronological order with dates and descriptions. Promise-to-pay appears only for cases with an explicit typed promise record. Back navigation preserves search, filters, and list scroll position. No case actions, recovery API calls, dependencies, or backend file changes were added; DesignPreview and Recovery Overview remain preserved.

| Files | Change |
| --- | --- |
| frontend/src/types/recovery.ts | Added typed case details, promises, and activity events; made follow-up date nullable for resolved/closed cases |
| frontend/src/data/demoCaseDetails.ts | Added synthetic loan terms, balanced amounts, explicit promise records, and activity for all ten case IDs |
| frontend/src/components/cases/CaseFinancialSummary.tsx | Displays original, recovered, outstanding, and monthly EMI values with the accounting assumption |
| frontend/src/components/cases/CaseActivityTimeline.tsx | Displays sorted, dated synthetic events and payment amounts |
| frontend/src/pages/RecoveryCaseDetailPage.tsx | Composes the read-only case header, financials, loan/recovery information, optional promise, and timeline |
| frontend/src/pages/RecoveryCasesPage.tsx | Opens details by case ID and restores the filtered list and scroll position on back |
| frontend/src/components/cases/RecoveryCasesList.tsx | Sends existing desktop/mobile case selections to page-level detail state |
| frontend/src/components/cases/SelectedCasePanel.tsx | Removed after confirming its only use was the case list and replacing its behavior with the dedicated page |
| README.md, PROGRESS.md | Documented details, synthetic accounting, event reconciliation, and checks |

| Check | Observed result |
| --- | --- |
| Frontend production build | `npm run build` passed TypeScript and Vite production build |
| Backend health test | Existing unittest discovery passed 1 test; Starlette/httpx emitted its existing deprecation warning |
| Whitespace check | `git diff --check` passed |
| Case/detail ID coverage | Browser opened all ten cases and confirmed the selected record ID and name |
| Financial consistency | Browser verified original = recovered + outstanding and synthetic payment totals = recovered amount for all cases |
| Timeline and promises | Browser verified chronological event dates and descriptions; promise content appears only for the two explicit records |
| Back navigation | Browser confirmed search, filters, and list scroll position persist after opening a case |
| Responsive and preserved features | Headless Chrome inspected 1440, 900, 390, and 320px layouts with no horizontal overflow; Overview retained its seven chart points and health showed Connected |
| Physical devices and other browsers | Not tested |

## Pending phases

Agreed API integration, authentication, database and authorized recovery business actions remain pending.
