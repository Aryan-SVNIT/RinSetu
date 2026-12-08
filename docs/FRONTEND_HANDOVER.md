# RinSetu frontend handover

## Run and test

From frontend/ on Node 24, run `npm ci` and `npm run dev -- --host 127.0.0.1`. Open http://127.0.0.1:5173. Run `npm run lint`, `npm test` and `npm run build` for ESLint, formatter and portfolio tests, and TypeScript/Vite production bundling. Use npm.cmd if Windows PowerShell blocks npm.ps1. See the [README](../README.md) for backend startup.

## Screens

| Path | Current behavior |
| --- | --- |
| /, /dashboard | Redirect to Recovery Overview; synthetic reports and independent live health status. |
| /cases, /cases/:caseId | Searchable case register and read-only masked snapshot, including an unknown-ID state. |
| /agents, /promises | Agent workloads and commitments from the same cohort. |
| /payments, /communication, /analytics, /audit-logs, /settings | Workspace placeholders. |
| /login, /agent/worklist | Standalone placeholders. |
| Other paths | 404 and a working return link. |
| /?preview=design | Development-only interactive component preview. |

## Integration points

- The API origin defaults to http://127.0.0.1:8000. Copy .env.example to frontend/.env.local and edit VITE_API_BASE_URL to override it. Restart Vite. This variable is public. GET /api/health is the only live project API call and expects a successful JSON response with status equal to ok.
- src/config/navigation.ts and src/App.tsx define navigation and routing. AppLayout owns shell state. Sidebar uses NavLink; Outlet renders the selected page.
- src/components/ui/ provides buttons, form controls, modal, tabs, typed DataTable, pagination, feedback and status indicators. src/utils/format.ts expects rupees, ratio percentages and explicit dates.
- src/services/dashboardService.ts loads the bundled synthetic asset. DemoPortfolio handles loading, retry and failure. src/services/portfolioReport.ts derives balances and charts for a single intake cohort and cutoff. Cases, agents and promises share those records.
- Backend teammate: agree identifiers, money units, timezones, payment states, permissions, masking, assessment provenance and assignment history before integration. No official API contract was present. See [fixture assumptions](DEMO_PORTFOLIO.md).
- Frontend teammate: map agreed responses in the service layer, preserve explicit demo and error states, and rerun financial, keyboard, routing and responsive checks. Authentication, notifications and money movement require backend services.
- Deployment: serve static files directly, send /api/* to FastAPI, and rewrite frontend document paths to index.html. Test a direct refresh at /cases/DEMO-1204 on the target host.

See [frontend progress](FRONTEND_PROGRESS.md) for verification results and remaining manual checks.
