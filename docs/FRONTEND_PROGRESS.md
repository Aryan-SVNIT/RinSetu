# RinSetu frontend progress

## Phase 01C — routing and page structure, complete

Phase 01A supplied the theme and basic UI components. Phase 01B supplied the responsive shell and drawer. Phase 01C connects that shell to browser history using react-router 8.5.3. The working checkout was main with existing uncommitted Phase 01B files. No Git history operations or backend edits were performed.

### Route inventory

| Path | Screen |
| --- | --- |
| / | Redirect to /dashboard with history replacement |
| /dashboard | Recovery Overview |
| /cases | Recovery Cases |
| /agents | Field Agents |
| /payments | Collections |
| /promises | Promises to Pay |
| /communication | Outreach |
| /analytics | Analytics |
| /audit-logs | Compliance and Audit Logs |
| /settings | Settings |
| /cases/:caseId | Case Details, echoes the requested ID |
| /login | Standalone sign-in placeholder |
| /agent/worklist | Standalone field worklist placeholder |
| Unmatched URL | 404 with Return to Overview |
| /?preview=design | Existing development-only design preview |

### Files and behavior

- App.tsx defines the route tree and root redirect. config/navigation.ts pairs each existing workspace path with its component and header title.
- AppLayout.tsx hosts the Outlet and retains collapse state. Sidebar.tsx renders NavLinks. MobileDrawer.tsx includes links in its Tab loop. Header.tsx uses the updated text token.
- pages/OverviewPage.tsx displays the real backend health result. CasesPage.tsx, AgentsPage.tsx, PaymentsPage.tsx, PromisesPage.tsx, OutreachPage.tsx, AnalyticsPage.tsx, AuditLogsPage.tsx and SettingsPage.tsx describe the corresponding future business workflows.
- CaseDetailsPage.tsx reads the URL parameter. LoginPage.tsx, AgentWorklistPage.tsx and NotFoundPage.tsx can render outside the manager shell. PagePlaceholder.tsx shares page copy layout using the existing Card.
- styles/theme.css defines the forest, secondary green and lime tokens and local font stacks. Button.tsx, Badge.tsx and DesignPreview.tsx use the updated tokens. The branding uses locally available Manrope, Inter and Noto Sans Devanagari with system fallbacks.
- frontend/package.json and package-lock.json record React Router. README.md documents navigation, manual startup and deployment fallback. PROGRESS.md links to this record.

### Verification on Windows

- Baseline production build, browser workspace selection, design preview and live health passed before implementation.
- Final standalone TypeScript check and production build passed. Existing Python health endpoint test passed (1 test); its existing Starlette TestClient deprecation warning persists.
- Automated headless Chrome at 1440 px verified root redirect, all nine sidebar links and direct entries, route headings, active styling, and persistence of collapsed navigation across selections.
- Direct case URL, displayed case ID, Cases highlight, page refresh, Back and Forward passed. Standalone pages, unmatched URL and working return links passed.
- At 360 px, the mobile drawer's focus loop included links, selecting Audit Logs closed the drawer, focus returned to the toggle, and the viewport had no horizontal overflow.
- Chrome verified Connected against the real API and opened the development preview. Normal checks reported only the pre-existing favicon.ico 404.
- No ESLint configuration exists. Physical devices, screen readers, and a deployed host's rewrite rules were not tested.

### Limitations and handoff

The case identifier comes from the URL and does not confirm a case exists. Login and agent pages have no authentication or role enforcement. No customer records, portfolio figures, charts or business APIs are used. The health service continues to read VITE_API_BASE_URL. Next phase: 01D, pending approval.

## Phase 01D — reusable UI components, complete

No new dependencies. All examples use four fictional references. Form validation and retry affect local React state only. The health indicator continues to call FastAPI.

| Files under frontend/ | Purpose |
| --- | --- |
| src/components/ui/Fields.tsx | Input, Select, Textarea, Checkbox and SearchInput with native control props, labels and linked errors |
| src/components/ui/Feedback.tsx | LoadingSpinner, Skeleton, EmptyState, ErrorState and InlineAlert |
| src/components/ui/Headers.tsx | PageHeader, SectionHeader and StatCard |
| src/components/ui/Modal.tsx | Labeled native dialog, opener focus restoration and Escape/backdrop/close dismissal |
| src/components/ui/Tabs.tsx, Pagination.tsx | Controlled tab selection with arrow/Home/End keys and one-based page navigation |
| src/components/ui/DataTable.tsx | Generic typed columns, accessible headings, loading and empty views, optional sort and row action callbacks |
| src/components/ui/Indicators.tsx | RiskIndicator, configurable StatusIndicator, AmountDisplay and Avatar |
| src/utils/format.ts, tests/format.test.mjs | Indian grouping, INR, percentage and date/time formatting plus Node regression tests |
| src/pages/ComponentExamples.tsx, DesignPreview.tsx | Isolated interactive samples in the existing development-only preview |
| src/pages/PagePlaceholder.tsx, src/styles/theme.css | Reuse PageHeader in workspace pages and share field styling through a Tailwind utility |

**Formatter contract.** AmountDisplay and formatINR accept rupees including fractional rupees. Convert paise before calling. formatPercent expects a ratio (0.345 gives 34.5%). Missing or non-finite numeric inputs display an em dash. formatDate accepts a Date, YYYY-MM-DD or an ISO timestamp with an explicit offset. It displays in Asia/Kolkata; pass true as the second argument to include time.

**Verification.** Standalone TypeScript and the production build passed. Node passed all 5 formatter tests, and the existing backend health test passed (1). Headless Chrome checked form labels, linked validation errors, required/disabled states, sorting both directions, search, pagination, row selection, modal close/Escape/backdrop and focus restoration, keyboard tabs, simulated loading/empty/error and retry. The development preview had no horizontal document overflow at 360, 390, 768, 1024 and 1440 px; the table scrolled within its own region at 360 px. Phase 01C routing regression checks passed, including direct URLs, Back/Forward, mobile drawer selection and real backend connectivity. Serving the production build confirmed that /?preview=design opens Recovery Overview. No new normal-use browser errors appeared. The pre-existing favicon 404 and backend test deprecation warning persist.

ESLint remains unconfigured. Screen readers, physical phones and cross-browser testing remain unverified. Risk labels are supplied examples; no risk score is calculated. Phase 01E dashboard data and business integration are pending separate approval.

## Phase 01E — manager dashboard, complete

Recovery Overview, Recovery Cases, Field Agents, Promises and Case Details use one deterministic synthetic portfolio. The reporting selector switches between two fixed intake cohorts. Shares and charts are derived at the cohort cutoff. Recovery Overview also shows the existing, independent API health result.

| Frontend file | Purpose |
| --- | --- |
| src/mocks/portfolio.json | Masked case and loan references, fictional agent assignments, visits, payments and promises |
| src/types/portfolio.ts | Types for source records and enriched case rows |
| src/services/dashboardService.ts | Reads the bundled demo file, propagates failures and accepts a request cancellation signal |
| src/services/portfolioReport.ts | Computes cohort balances, recovery ratio, daily receipts, ageing, risks, agent totals and attention lists |
| src/components/dashboard/DemoPortfolio.tsx, ReportPage.tsx | Async loading/error/retry, empty-cohort UI, Demo Data label and shareable period selection |
| src/components/charts/CollectionsChart.tsx | Lazy-loaded responsive Recharts chart with currency tooltip and text summary |
| src/components/dashboard/PriorityCases.tsx | Typed searchable, sortable, paginated table with two filters and case links |
| src/components/dashboard/Operations.tsx | Risk and ageing views, agent workload, promises and attention lists |
| src/pages/OverviewPage.tsx, CasesPage.tsx, CaseDetailsPage.tsx, AgentsPage.tsx, PromisesPage.tsx | Manager overview, case register, read-only case timeline, agent and commitment views |
| tests/portfolio.test.mjs | Cohort reconciliation, receipt exclusions, operational consistency and zero denominator regression tests |
| package.json, package-lock.json | Added Recharts 3.11.3 as the only new direct dependency |

### Verification

- Standalone TypeScript and Vite production build passed. The build emitted the JSON fixture as an asset and the chart as a separate JS chunk.
- All 11 Node tests passed (6 portfolio, 5 formatting). Existing backend health test passed (1 test) with its previous Starlette deprecation warning.
- Headless Chrome verified the two reporting periods, search, risk and status filters together, sorting by amount and DPD, pagination, linked case details, unknown case handling, agent and promise views, development preview and actual health connectivity.
- Chart rendered and the document and main area had no horizontal overflow at 360, 390, 768, 1024 and 1440 px. Normal navigation reported the existing favicon 404.
- Controlled browser fetch responses verified loading, empty, error and retry states. A first test hook across reload did not observe the request. Repeating within the mounted browser session successfully held the demo fetch, returned empty data and simulated a 503, then restored the fixture. No test hooks were added to the app.

See [demo assumptions](DEMO_PORTFOLIO.md) before integrating real APIs. No cost dataset, real borrower information, risk engine or payment processing is present. Physical-device and screen-reader checks remain pending. Next phase: 01F, pending approval.


## Phase 01F — final frontend review, complete

Phase 01A supplied the design system, 01B the responsive shell, 01C routing, 01D components and 01E the synthetic dashboard. The combined frontend passed the Phase 01F checks below.

| Changed files | Purpose |
| --- | --- |
| frontend/src/components/layout/AppLayout.tsx | Contain positioned descendants in the main scroll region. The uncorrected 484 px viewport could scroll a 1931 px document as well as its main content. |
| frontend/src/components/layout/Header.tsx | Preserve the notification placeholder's accessible label and free space for the full Recovery Overview title at 360 px. |
| frontend/index.html and public/favicon.svg under frontend/ | Use the layered brand mark as a favicon and remove the 404. |
| frontend/src/components/ui/Tabs.tsx | Remove an unused initial assignment in the keyboard handler found by lint. |
| frontend/eslint.config.js, package.json and package-lock.json | Add repeatable lint and test commands and dev dependencies eslint 10, @eslint/js, typescript-eslint and globals. |
| README.md, PROGRESS.md, docs/FRONTEND_PROGRESS.md and docs/FRONTEND_HANDOVER.md | Verification instructions, phase status and integration handoff. |

### Actual results on Windows

- ESLint passed with zero warnings. TypeScript passed with unused locals and parameters checked. Vite built production HTML, CSS, JS, chart chunk and demo asset. All 11 frontend Node tests and the existing FastAPI health test passed.
- Dashboard and design preview checked at 360, 390, 768, 1024, 1440 and 1920 CSS px. The page had no unintended horizontal overflow; main scrolled independently, chart rendered, narrow tables scrolled internally and the modal fit each viewport. Phone and desktop dashboard screenshots were inspected.
- Headless Chrome verified all sidebar routes, active links, direct entry, nested cases, refresh, history, 404 recovery, skip link, drawer focus and Escape, and desktop collapse persistence.
- Chart, period changes, cohort values, case search, combined filters, both sort columns, pagination, case links, unknown IDs, agent and promise pages passed. Connected was verified against FastAPI. Blocking only health showed Disconnected while the demo remained usable.
- Form labels, errors, disabled/required states, keyboard tabs, loading/empty/error/retry samples, three modal dismissal methods and focus restoration passed. Reduced-motion emulation suppressed the loading spinner's animation. Twelve sampled heading, label, metric, link, button and badge contrast ratios ranged from 4.94:1 to 14.94:1. Final normal-use runs reported zero browser console/network errors.
- Reviewed mock/service boundaries and frontend configuration. All 16 case IDs and masked display fields passed a fixture check. Three agents are fictional. A frontend pattern scan found no matching hardcoded credentials.
- Initial lint found the tab assignment; the initial browser inspection reproduced the missing favicon and layout issues. Corrected and retested. Local services needed restarting; npm registry and Vite temporary config access needed sandbox permission. The existing backend Starlette TestClient deprecation warning persists.
- Manual follow-up: physical phones, screen-reader interaction, Firefox/Safari, and deep-link rewrites on the eventual deployment host. Width tests used emulation. Contrast sampling is not a full accessibility audit.

Phase 01 has ended. See [frontend handover](FRONTEND_HANDOVER.md) for the route inventory, reusable UI, mock services, API dependencies and remaining frontend responsibilities.
