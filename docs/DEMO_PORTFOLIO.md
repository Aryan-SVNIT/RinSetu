# Demo portfolio assumptions

These are frontend fixture conventions for Phase 01E. No agreed API contract was present in the checkout.

- All case IDs, masked names, loan suffixes, agent identities, scores, reasons and events are fictional. The static fixture is public and read-only.
- Amounts are rupees. Each cohort includes cases assigned to the lender's recovery portfolio by intake date, including those awaiting an individual agent. The denominator is the original overdue amount for exactly these cases.
- Each report uses a fixed end-of-day cutoff. December runs from 1–8 Dec 2026, and November from 1–30 Nov 2026. These are separate intake cohorts, not cumulative balances or a month-on-month trend.
- Only confirmed payments belonging to those cases and dated inside the period reduce outstanding amounts. Pending and failed attempts remain visible in case history. A zero balance marks a resolved case. There are no reversals, overpayments or costs in this fixture.
- DPD, assignment, follow-up dates and example risk assessments are snapshot fields. Ageing and risk counts include active cases only. Agent receipts are confirmed payments on assigned cases. Completed visits come from visit records. Promise statuses are fixture labels as of the cutoff, with fulfilled amounts supported by confirmed payments. Overdue follow-ups are open-case follow-up dates earlier than the cutoff.
- No cost per recovery is shown because collection expenses are unavailable. Health connectivity concerns only GET /api/health; loading demo data never makes a business API call.
- Before real integration, coordinate with the backend teammate on stable case/agent identifiers, units (rupees or paise), payment confirmation and reversal semantics, cutoff/timezone, risk labels, assessment provenance, and authorization/masking boundaries. Replace the demo service explicitly once a contract is agreed. A failed real request must surface an error.
