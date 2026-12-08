# RinSetu (ऋणसेतु)

Smarter Recovery. Stronger Trust.

RinSetu is a debt recovery and collection platform for banks and NBFCs. Phase 00 establishes the React and FastAPI applications and verifies that they communicate. Phase 01A adds the Foundations preview for frontend design and components. Phase 01B provides a reusable responsive application shell. Phase 02A adds the Recovery Overview, Phase 02B adds Recovery Cases Management, and Phase 02C adds read-only Individual Recovery Case Details; all use explicitly synthetic demo fixtures and do not use recovery APIs or real customer data. The preserved Design Preview remains available in the source for future reference. The application header calls the existing backend health endpoint once per page load.

## Project files

```text
RecoverIQ/
├── frontend/
│   ├── index.html          HTML entry point and React mount element
│   ├── package.json        Frontend dependencies and dev/build commands
│   ├── package-lock.json   Exact frontend dependency resolution for npm ci
│   ├── tsconfig.json       TypeScript compiler settings
│   ├── vite.config.ts      Vite plugins for React and Tailwind, and local port
│   └── src/
│       ├── main.tsx        Mounts the app and imports its stylesheet
│       ├── App.tsx         Switches between Overview and Cases inside the application shell
│       ├── pages/RecoveryOverview.tsx   Composes the demo dashboard sections
│       ├── pages/RecoveryCasesPage.tsx   Composes case metrics, search, filters and list
│       ├── pages/RecoveryCaseDetailPage.tsx   Read-only details for one synthetic case
│       ├── pages/DesignPreview.tsx   Preserved Foundations preview and component examples
│       ├── components/dashboard/   KPI cards, collection trend, follow-ups and cases
│       ├── components/cases/   Case filters, responsive list, financial summary and timeline
│       ├── components/ui/   Button.tsx, Card.tsx and Badge.tsx shared primitives
│       ├── components/layout/   AppLayout, responsive AppHeader and Sidebar
│       ├── config/navigation.ts   Central navigation item configuration
│       ├── data/demoRecovery.ts   Synthetic portfolio metrics and fictional case records
│       ├── data/demoCaseDetails.ts   Synthetic loan terms, payments and activity history
│       ├── hooks/useBackendHealth.ts   React state, timeout and effect cleanup
│       ├── services/health.ts   Requests and validates the health response
│       ├── styles/theme.css    Tailwind entry, named tokens and typography
│       ├── types/recovery.ts   Typed dashboard, case and activity data structures
│       ├── utils/formatCurrency.ts   Indian rupee formatting helpers
│       ├── assets/         Images and fonts
│       ├── types/          Types shared across features
│       └── utils/          Small framework-independent helpers
├── backend/
│   ├── app/
│   │   ├── __init__.py     Identifies the Python application package
│   │   └── main.py         FastAPI app, local CORS policy and health route
│   ├── requirements.txt   Backend runtime and endpoint-test dependencies
│   └── tests/
│       └── test_health.py  Checks the response code and JSON body
├── docs/.gitkeep           Preserves the empty documentation directory in Git
├── .gitignore              Excludes dependencies, builds, caches and local env files
├── .env.example            Sample public API origin for Vite
├── AGENTS.md               Permanent development rules
├── PROGRESS.md             Phase status, verification results and known issues
└── README.md               Setup, startup and testing guide
```

The application shell uses RinSetu's forest green (#102C28), secondary green (#245747), warm ivory (#F7F8F4), white (#FFFFFF) and soft lime (#D5E9BD). Theme tokens and the Foundations design preview remain shared across the UI. Overview and Cases switch between the two implemented screens using simple in-app state; no URL routing is added. Other sidebar items remain clickable placeholders. Desktop shows labeled navigation, tablet uses a compact icon rail, and mobile opens the navigation as a drawer. On mobile, the drawer can be closed with its close button, the backdrop, or Escape. Keyboard focus moves into the drawer, stays within it while open, and returns to the menu button when it closes.

The Recovery Overview and Recovery Cases are built from typed data in `frontend/src/data/demoRecovery.ts`. All names, case IDs, account references, dates and portfolio amounts are fictional. The prominent DEMO DATA label distinguishes these examples from live portfolio information. The month-to-date recovery rate is calculated as amount recovered this month divided by the amount due this month. The chart shows the seven daily collection values from the same demo fixture. The header's Connected or Disconnected badge reports only the existing backend health check; it does not mean the dashboard data is live.

Recovery Cases uses the same fictional case fixture. Its search checks customer name and account reference; status, priority and overdue-range filters combine, and Reset clears them together. Summary counts are calculated from all ten demo records, independent of filters. Follow-up due counts include active cases whose next follow-up date is on or before the fixture's fixed 8 December 2026 date; Resolved and Closed cases are excluded.

Selecting a case opens its dedicated details view. Supplemental synthetic loan and activity details are stored separately in `frontend/src/data/demoCaseDetails.ts` and keyed by the existing case ID. The simplified demo principal follows original loan amount = amount recovered + outstanding amount; this is not real bank loan accounting. Synthetic payment events add up to the recovered amount shown. Timeline events display oldest first, and promise-to-pay information appears only when that case has an explicit promise record. Back navigation returns to the same filtered case list. Details are read-only and perform no customer contact, payment or account update. The typed shape is ready for a frontend adapter once the FastAPI response contract is agreed with the backend teammate; this phase adds no recovery endpoint.

## Working with the design preview

`DesignPreview.tsx` remains in the project but is no longer the main screen. The Tailwind v4 Vite plugin compiles utilities referenced in the source. The CSS theme defines the colors and radii used by those utilities. Typography uses Inter when available locally, followed by a system font. Badge labels use darker text shades on tinted backgrounds.

A component receives its inputs as props. For example, `<Button variant="secondary" onClick={handleClick}>Review</Button>` chooses the secondary appearance, forwards the click handler and renders “Review” as its children. The variant type comes from the keys of the style map, so TypeScript catches an unsupported spelling. Card wraps arbitrary children and Badge labels a status. The sample buttons only update the preview message. The backend badge reflects a real HTTP request.

Empty reserved folders contain a .gitkeep placeholder. From frontend/, use `npx tsc --noEmit` to check types. To check the preview manually, tab through the buttons, activate each enabled variant, and resize the browser. The typography and badge cards stack at narrow widths. No lint script is currently configured.

## Installation and startup

Use Node.js 24 with npm, Python 3.14 and Git to match the verified environment. Open two terminals in the RecoverIQ directory. Run the installation steps once. On later runs, enter the same directories and use just the startup command in each terminal.

### Terminal 1 — backend on Windows PowerShell

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload
```

### Terminal 1 — backend on Linux/macOS

```sh
cd backend
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m uvicorn app.main:app --reload
```

### Terminal 2 — frontend on either platform

```sh
cd frontend
npm ci
npm run dev -- --host 127.0.0.1
```

Open http://127.0.0.1:5173. Use Ctrl+C in each terminal to stop its server.

## Test the connection

1. With both servers running, open the Recovery Overview. Expect a visible **DEMO DATA** label and **Connected** in the backend health badge. Dashboard metrics and cases remain synthetic.
2. Open the browser's Network panel and refresh. Inspect the GET to http://127.0.0.1:8000/api/health. A successful health check returns HTTP 200 and `{"status":"ok"}`. The browser allows the page to read the response because FastAPI permits the frontend origin through CORS.
3. Stop Uvicorn and refresh the frontend. Expect **Disconnected** in the backend health badge; the synthetic dashboard remains visible. Restart Uvicorn and refresh to see **Connected** again.
4. To test the API independently, open http://127.0.0.1:8000/docs and execute GET /api/health. From a terminal use `curl.exe -i http://127.0.0.1:8000/api/health` on Windows or `curl -i http://127.0.0.1:8000/api/health` on Linux/macOS.

From the backend directory, run the automated test with either command for your platform. The test starts its own in-process client.

```powershell
.\.venv\Scripts\python.exe -m unittest discover -s tests -v
```

```sh
.venv/bin/python -m unittest discover -s tests -v
```

From the frontend directory, run `npm run build` to type-check and produce the production files in `dist/`.

## Troubleshooting

- **Disconnected** — Confirm the API URL responds directly. Open the page on localhost or 127.0.0.1 using port 5173. The API allows these two development origins. A failed request, invalid health response or five-second timeout displays Disconnected.
- **Port in use** — Stop the other service using port 5173 or 8000. If you choose a different API port, copy the root `.env.example` to `frontend/.env.local`, edit `VITE_API_BASE_URL`, restart Vite, and start Uvicorn with the matching `--port`. Vite variables are public.
- **Python import errors** — Run the backend commands from the backend directory using the virtual environment's Python executable.
- **PowerShell blocks npm.ps1** — Use `npm.cmd` in place of `npm` for each command.
- **Dependency download errors** — Check network access to PyPI and the npm registry. On Linux, a missing venv module may require the distribution's python3-venv package.
