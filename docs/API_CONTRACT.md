# RinSetu API contract · draft for joint review

GET /api/health and GET /api/health/db are implemented. Phase 02A proposes the remaining interface. Frontend and backend developers should record decisions together before implementation or changes to this draft. Existing frontend fixtures are described in [demo assumptions](DEMO_PORTFOLIO.md); their shapes are local view models.

## Shared wire conventions proposed for Phase 02

Use the existing /api prefix and snake_case JSON. IDs are opaque strings. Date means YYYY-MM-DD in Asia/Kolkata; instant means ISO 8601 UTC with Z. A question mark below means nullable; optional query parameters may be omitted. Every *_paise amount is an integer in INR, restricted to safe JSON integer range at the API boundary. Database calculations use integer arithmetic. recovery_rate_pct is a JSON number in percentage points, rounded once to two decimals; zero original returns 0. cost_per_recovery_paise is null until cost records exist.

For the current React view helpers: `formatINR(amount_paise / 100)` and `formatPercent(recovery_rate_pct / 100)`. Example: 12,500,000 paise renders as ₹1,25,000; a rate of 34.5 represents 34.5%. For the existing synthetic December cohort, ₹8,26,000 original and ₹93,500 recovered correspond to 82,600,000 and 9,350,000 paise, 73,250,000 remaining, and 11.32 percentage points. These are a unit-conversion check, not a promise about the later database seed.

**Development access.** Business reads below require explicitly enabled local development or test mode and synthetic records until Phase 03. Fail closed in other environments. Loopback by default; explicit approved LAN binding only. CORS controls browser origins and grants no identity or permission. Future access scopes below must be enforced on the server. Cross-scope objects should not disclose their existence.

**List envelope.** `{items: T[], page: int, page_size: int, total: int}`. Page ≥ 1, default 1; page_size 1–100, default 25. Empty or out-of-range pages return 200 with an empty array. total counts matching records before pagination. Sort only via a field allowlist and bind parameters; add ID as final ascending tiebreaker.

**Business errors (proposal).** `{"error":{"code":"invalid_query","message":"Invalid page size.","fields":[{"field":"page_size","reason":"Expected 1 through 100."}]}}`. fields is an optional array of string pairs. Use 422 for invalid inputs, 404 for unknown/inaccessible objects, 503 for dependency unavailability and 500 for an unexpected failure. Future authentication adds 401/403. Never echo raw SQL, database URLs, credentials, borrower values or stack traces. Existing health success shape is preserved.

**Cutoff semantics.** Dashboard start_date and end_date select the episode intake cohort and its end-of-day reporting cutoff. Require both or neither, start ≤ end. For deterministic demo reads, configure and publish a default reporting window; do not substitute the host clock. Lists/details use the latest available snapshot by default; optional as_of date selects an earlier cutoff. Case lists additionally accept the dashboard cohort pair; end_date then supplies as_of (conflicting values return 422). Display one row per case; balance and risk describe its latest episode visible at cutoff. Dashboard money can cover multiple episodes per case. Define the default window jointly before 02E.

## Endpoints

All GETs have no request body. Only list endpoints use the list envelope.

| Method and path | Inputs | Success response and purpose | Access and status |
|---|---|---|---|
| GET /api/health | None | 200 `{"status":"ok"}` · process health | Current, no authentication; no DB dependency |
| GET /api/health/db | None | 200 `{"status":"ok"}` after a minimal DB query; 503 dependency_unavailable otherwise | 02B implemented, local diagnostics |
| GET /api/cases | Pagination; q string ≤80 (case ID or masked borrower display); risk low/medium/high/unassessed; status active/resolved; min_dpd/max_dpd nonnegative integers with min ≤ max; agent_id string; unassigned boolean; as_of or cohort dates; sort case_id/dpd/outstanding_paise; direction asc/desc. Default case_id asc; reject conflicting agent/unassigned filters. | 200 list of CaseRow | 02E proposed, assigned agent or scoped manager |
| GET /api/cases/{case_id} | case_id string; optional as_of | 200 CaseDetail for the selected snapshot; 404 if absent by cutoff | 02E proposed, assigned agent or scoped manager |
| GET /api/borrowers/{borrower_id} | borrower_id string; optional as_of | 200 BorrowerDetail with only authorized account summaries; 404 when outside scope | 02E proposed, case-related access; no bulk search |
| GET /api/agents | Pagination; optional branch_id string, as_of, start_date/end_date cohort pair; default display_name asc then agent_id | 200 list of AgentRow for the scoped team | 02E proposed, manager |
| GET /api/agents/{agent_id} | agent_id string; same dates as agent list | 200 AgentRow; 404 if unavailable | 02E proposed, self or scoped manager |
| GET /api/dashboard/summary | Optional start_date/end_date; optional branch_id string within scope | 200 Summary, including zero totals for empty cohort | 02E proposed, scoped managers/executives |

### Proposed response types

All object keys are required unless explicitly noted. Arrays can be empty. Agents accept the same cutoff conflict rules as cases. Report dates outside retained history should return a documented 422 rather than fabricated history.

- **CaseRow:** case_id, borrower_id, masked_borrower_name, masked_account_ref (strings); episode_id string; dpd integer ≥0; outstanding_paise integer; currency "INR"; risk enum as above; status active/resolved; agent nullable {agent_id:string, display_name:string}. From episode, approved borrower/account projections, latest assessment and current assignment at cutoff.
- **CaseDetail:** CaseRow plus as_of date; loan {loan_type:string, emi_paise:int, missed_emis:int, overdue_since:date}; opening_overdue_paise and confirmed_recovered_paise integers for the displayed episode; assessment nullable {score:int 0–100, category:enum, reasons:string[], assessed_at:instant, method_version:string, synthetic:boolean}; payments [{payment_id:string, amount_paise:int, status:pending/failed/confirmed, initiated_at:instant, verified_at:instant?, synthetic:boolean}]; promises [{promise_id:string, amount_paise:int, due_on:date, status:upcoming/fulfilled/broken/cancelled}]; activity [{at:instant, kind:string, display_text:string}]. Histories are episode-scoped, chronological by timestamp then ID; apply explicit per-section caps and truncation metadata before real-volume use. Use sanitized event summaries. No provider transaction identifiers, raw notes, addresses, GPS or private audit payload.
- **BorrowerDetail:** borrower_id, masked_display_name (strings); accounts [{loan_id:string, masked_account_ref:string, loan_type:string, case_id:string?, outstanding_paise:int?}]. Unknown balance is null; a settled obligation is zero.
- **AgentRow:** agent_id, display_name, branch_id, branch_name (strings); active_assignment_count, completed_visit_count, confirmed_recovered_paise (integers); capacity_cases and available_slots (nullable integers). Capacity absent → null slots; otherwise max(0,capacity − active assignments). Count visits from visit records. Attribute confirmed receipts to assignment at verification. For a cohort filter, activity counts/receipts describe that cohort; capacity and current workload describe all in-scope active assignments at cutoff, so availability is meaningful. Keep global staff/contact info private.
- **Summary:** start_date, end_date, timezone ("Asia/Kolkata"), currency ("INR"), synthetic (boolean); original_assigned_overdue_paise, confirmed_recovered_paise, remaining_overdue_paise, active_case_count, unassigned_high_risk_case_count (integers); recovery_rate_pct (number); cost_per_recovery_paise (nullable integer); risks [{category:risk enum, case_count:int}]; ageing [{bucket:"1-30"|"31-60"|"61-90"|"91+", case_count:int, outstanding_paise:int}]; promises {upcoming:int, fulfilled:int, broken:int, cancelled:int}; agent_workload [{agent_id:string, display_name:string, active_cohort_cases:int}]. Include empty buckets with zeros. Monetary denominator includes portfolio intake awaiting an agent. Ageing and risk counts cover open cases. Count commitments recorded for cohort episodes by cutoff, using their status at cutoff. Daily trends, if agreed, can be an added field; no chart endpoint is approved.

### Example case list response · proposed, synthetic

```json
{
  "items": [{
    "case_id": "CASE-DEMO-01", "episode_id": "EP-DEMO-01",
    "borrower_id": "BOR-DEMO-01", "masked_borrower_name": "A•• K••",
    "masked_account_ref": "•••• 1201", "dpd": 35, "outstanding_paise": 75000,
    "currency": "INR", "risk": "unassessed", "status": "active", "agent": null
  }],
  "page": 1, "page_size": 25, "total": 1
}
```


## Later endpoint candidates · not implemented or agreed

These rows identify integration boundaries for review. Money/time, error and pagination conventions above apply where relevant. Request and response fields below are illustrative minimums.

| Method and path | Purpose and candidate request → response | Expected authorization |
|---|---|---|
| POST /api/auth/sessions | Sign in: login_id and secret strings → session metadata and expiry instant; credential scheme TBD in Phase 03 | Public entry with future abuse controls |
| GET /api/cases/{case_id}/risk-assessments | case_id + pagination → assessments with score, reasons, method version and assessed_at | Assigned agent/scoped manager |
| POST /api/cases/{case_id}/assignments | agent_id and reason_code strings → assignment_id and started_at | Scoped manager |
| POST /api/cases/{case_id}/field-visits | offline_id string, occurred_at instant, optional lat/lon/accuracy numbers, outcome_code string → visit_id and received_at | Assigned agent |
| POST /api/cases/{case_id}/payments | amount_paise integer, currency and request_key strings → payment_id and pending status | Authorized collection workflow; no client confirmation |
| POST /api/cases/{case_id}/promises | amount_paise integer, due_on date → promise_id and status | Assigned agent/scoped manager |
| GET /api/cases/{case_id}/communications | case_id + pagination → redacted channel, status and requested_at records | Case-scoped staff |
| GET /api/audit-logs | approved time/scope filters + pagination → safe actor/action/time projections | Authorized compliance reviewer |
| GET /api/analytics/sentiment | approved geography, period and aggregation level → reviewed aggregate counts with suppression | Authorized aggregate reporting only |

## Frontend/backend review checklist

1. Confirm public ID shapes, date windows, page size limits, error field names, masking and authorization scopes.
2. Agree paise conversion, ratio/percentage-point adapter, historical snapshot support and agent attribution against the [demo assumptions](DEMO_PORTFOLIO.md).
3. Decide detail history limits, reporting trend shape and contract evolution before wiring production-shaped clients.
4. Backend owner proposes changes here; frontend owner reviews examples against view models. Record both approvals and revision date before marking an endpoint agreed. Mark implemented only after OpenAPI and endpoint tests match. No external communication or team sign-off has occurred in 02A.

