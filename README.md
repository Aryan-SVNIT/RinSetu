# RinSetu (ऋणसेतु)

Smarter Recovery. Stronger Trust.

RinSetu is a debt recovery and collection platform for banks and NBFCs. Phase 00 establishes the React and FastAPI applications and verifies that they communicate. Phase 01A adds the Foundations preview for frontend design and components. Phase 01B opens a responsive workspace shell at the root URL. Phase 01C adds URL-based navigation and individual page placeholders. Recovery Overview checks backend health on mount. This phase uses no customer data.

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
│       ├── App.tsx         Renders the workspace or development preview
│       ├── pages/DesignPreview.tsx   Composes the live status and interactive samples
│       ├── components/ui/   Button.tsx, Card.tsx and Badge.tsx shared primitives
│       ├── components/layout/   AppLayout, Sidebar, Header and MobileDrawer
│       ├── config/navigation.ts    Workspace route paths, page components, titles and sidebar icons
│       ├── hooks/useBackendHealth.ts   React state, timeout and effect cleanup
│       ├── services/health.ts   Requests and validates the health response
│       ├── styles/theme.css    Tailwind entry, named tokens and typography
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
├── docs/.gitkeep           Original documentation directory placeholder
├── .gitignore              Excludes dependencies, builds, caches and local env files
├── .env.example            Sample public API origin for Vite
├── AGENTS.md               Permanent development rules
├── PROGRESS.md             Phase status, verification results and known issues
└── README.md               Setup, startup and testing guide
```

## Frontend verification

From `frontend/` on Node 24, run `npm run lint`, `npm test` and `npm run build`. See [frontend handover](docs/FRONTEND_HANDOVER.md) for routes, services and backend integration, and [frontend progress](docs/FRONTEND_PROGRESS.md) for the final QA results and manual verification limits.

## Manager dashboard demo

Open /dashboard for the December intake cohort or /dashboard?period=2026-11 for November. Choose a case ID in Priority cases to inspect its masked loan details, illustrative risk assessment, payment history, commitments and timeline. The demo asset ships with the frontend. FastAPI is only needed for the independent live health indicator.

From frontend/ run `node --test tests/format.test.mjs tests/portfolio.test.mjs` to verify both formatting and cohort reconciliation. See [demo assumptions](docs/DEMO_PORTFOLIO.md) for the reporting cutoff, units, and integration questions.

## Working with the workspace layout

The root URL redirects to /dashboard. Sidebar links update the URL and browser history. Refreshing keeps the current page. Open /cases/DEMO-1204 to inspect a synthetic case snapshot, or /login and /agent/worklist for standalone pages. Unknown URLs display a 404 with a link to Recovery Overview.

For production hosting, serve static assets normally and reserve /api/* for FastAPI. Rewrite other frontend document requests to /index.html so direct links and refreshes reach React Router. Missing asset and API requests should retain their normal error responses. No hosting configuration is deployed in this phase.

See [the frontend progress record](docs/FRONTEND_PROGRESS.md) for the route inventory, implementation notes, and test results.

At 1024 CSS pixels and wider, use the header toggle to collapse or expand the sidebar. At smaller widths, open the drawer, then select an item, press Escape, tap the backdrop or use Close navigation. Tab and Shift+Tab cycle inside the open drawer. Closing returns focus to the header toggle. From the top of the page, Tab then Enter activates Skip to content.

The notification indicator and Demo Manager avatar are display-only. See the Phase 01A preview during development at http://127.0.0.1:5173/?preview=design.

## Working with the design preview

The Tailwind v4 Vite plugin compiles utilities referenced in the source. The CSS theme defines the colors and radii used by those utilities. For example, changing the surface token updates cards and other elements styled with `bg-surface`. Typography uses Inter when available locally, followed by a system font. Badge labels use darker text shades on tinted backgrounds.

A component receives its inputs as props. For example, `<Button variant="secondary" onClick={handleClick}>Review</Button>` chooses the secondary appearance, forwards the click handler and renders “Review” as its children. The variant type comes from the keys of the style map, so TypeScript catches an unsupported spelling. Card wraps arbitrary children and Badge labels a status. The sample buttons only update the preview message. The backend badge reflects a real HTTP request.

Empty reserved folders contain a .gitkeep placeholder. From frontend/, use `npx tsc --noEmit` to check types. To check the preview manually, tab through the buttons, activate each enabled variant, and resize the browser. The typography and badge cards stack at narrow widths. Run `npm run lint` to check JavaScript and TypeScript.

### Phase 01D component checks

In the development design preview, validate an empty sample reference, then enter a value and validate again. Sort Amount in the Records tab, search for SAMPLE-02 and use View to open its modal. Escape returns focus to View. The Table state selector demonstrates loading, empty and error handling using synthetic records. The production build opens the workspace for this query.

From `frontend/` on Node 24, run `node --test tests/format.test.mjs` for the formatter tests and `npm run build` for type checking and production bundling.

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

1. With both servers running, open the welcome page. Expect the URL to change to **/dashboard** and the page to display **Recovery Overview** and **Connected**.
2. Open the browser's Network panel and refresh. Inspect the GET to http://127.0.0.1:8000/api/health. A successful health check returns HTTP 200 and `{"status":"ok"}`. The browser allows the page to read the response because FastAPI permits the frontend origin through CORS.
3. Stop Uvicorn and refresh the frontend. Expect **Disconnected** while the workspace remains usable. Restart Uvicorn and refresh to see **Connected** again.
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
