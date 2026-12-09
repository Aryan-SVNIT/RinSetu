# RinSetu database design · Phase 02C

Revision `02c_0001` implements the 15 foundation tables below on SQLite. FastAPI exposes process and database health. Phase 02D provides an explicit development seed command and isolated tests. Phase 02E projects the seeded portfolio into six opt-in GET endpoints. See the [seed instructions](../backend/README.md#seed-the-fictional-portfolio) and [development API contract](API_CONTRACT.md).

## Identity and history

Phase 02F verified the migration and repeatable seed on a fresh temporary SQLite file. Independent SQL matched the dashboard's opening amount, confirmed receipts and remaining balance at both November and December cutoffs. All five persisted money columns held integers. Case-list reads used four SELECTs at page sizes 1 and 100 on the fixture. See the [handover](BACKEND_HANDOVER.md#verification-and-operational-limits) for test isolation, index observations and scaling limits.

An account is a lender's loan, a case is its stable recovery file, and an episode is one spell of delinquency. An account may exist before it becomes overdue. When intake accepts an eligible overdue account, one transaction resolves its lender-scoped account key, creates or finds its case, and opens or reconciles its episode. A unique constraint guards against concurrent duplicate inserts. Re-read the winning record on conflict. Never reset a balance or reopen solely because an old file was replayed. Require an authoritative later delinquency date, settle conflicting inputs through review, and record the decision.

**Example.** Borrower B has loans L1 and L2. Import L1 twice with the same lender reference and delinquency start: both imports address C1/E1. L2 gets C2 if overdue. Reassigning C1 closes the previous assignment and inserts the next one atomically. E1 opens at 100000 paise; one verified payment of 25000 leaves 75000. Replaying its confirmation leaves 75000. A later confirmed 75000 settles E1. A new overdue spell creates E2 under C1; E1 receipts stay in E1's cohort.

## Entity relationships

The diagram shows principal ownership paths. Actor, manager and composite lender references are specified in the dictionary.

```mermaid
erDiagram
  lenders ||--o{ branches : operates
  lenders ||--o{ users : authorizes
  branches o|--o{ users : scopes
  users o|--o{ users : supervises
  users ||--o| agent_profiles : extends
  lenders ||--o{ borrowers : serves
  borrowers ||--o{ loan_accounts : holds
  branches ||--o{ loan_accounts : administers
  loan_accounts ||--o| recovery_cases : identifies
  recovery_cases ||--o{ episodes : retains
  episodes ||--o{ risk_assessments : receives
  recovery_cases ||--o{ assignments : delegates
  agent_profiles ||--o{ assignments : accepts
  episodes ||--o{ field_visits : records
  episodes ||--o{ borrower_notes : retains
  episodes ||--o{ payments : receives
  payments ||--o{ payment_events : verifies
  episodes ||--o{ promises : tracks
  recovery_cases o|--o{ audit_logs : traces
  episodes ||--o{ contact_logs : records
  episodes ||--o{ communication_logs : sends
  recovery_cases ||--o{ disputes : reviews
  borrower_notes ||--o{ note_analyses : contextualizes
```

## Reading the dictionary

Every table has a required opaque text primary key `id`. Every table except lenders carries a required `lender_id → lenders.id`. Each lender-owned parent also has UNIQUE(lender_id,id); child references below use composite foreign keys (lender_id,parent_id) to prevent cross-lender links. ID references are text. A question mark means nullable; other fields are required. T is a UTC instant, D a calendar date, I an integer, B a boolean, M nonnegative BIGINT paise. Identifiers, codes and names are text unless marked otherwise. JSON contains validated structured values. Index each referencing FK; named lookup indexes below supplement them.

Primary keys identify a row even if its display name changes. A foreign key checks that a referenced row exists. Many accounts can reference one borrower: that is one-to-many. Normalization stores the borrower once; joins retrieve related data. An index speeds common lookups with extra write/storage cost. A unique index also rejects duplicates. Use RESTRICT on referenced parents, including users, accounts, payments and audit actors. Deactivate master records; retain history by default. Production retention periods, legal holds, access and erasure procedures need lender approval before real data.

### Foundation tables implemented in 02C

| Table and purpose | Fields beyond common keys | Constraints, indexes, sensitivity and extension |
|---|---|---|
| lenders · tenant boundary | code, name, active:B | Unique code. No customer PII. Future lender-specific policy versions. |
| branches · operational scope | code, name, city, state, active:B | Unique (lender_id,code); index state/city. Business locations only. Regions can group branches later. |
| users · staff identity | staff_ref, display_name, role, branch_id? → branches, manager_id? → users, active:B | Unique lender/staff_ref; role in agent, manager_l2, manager_l1, executive. Reject self-management; service prevents cycles and checks reporting scope. Require branch for branch-scoped roles. Staff PII; deactivate on exit. Future identity-provider subject. |
| agent_profiles · field capacity | user_id → users, capacity:I? | Unique user_id; capacity ≥ 0 when set. Service requires agent role. Restricted workload data. Later availability and service regions. |
| borrowers · lender customer | borrower_ref, name, contact_ref?, city?, state?, pin_code?, created_at:T | Unique lender/borrower_ref. Optional PIN six digits. Name/contact/location restricted; seed non-deliverable references. Minimize collection; later controlled contact vault. |
| loan_accounts · identity and terms | account_ref, borrower_id → borrowers, branch_id → branches, loan_type, principal_paise:M, emi_paise:M, currency, created_at:T | Unique lender/account_ref after agreed canonicalization (preserve leading zeros); INR only in prototype. Restricted financial data; no duplicate current balance here. Future term revisions. |
| recovery_cases · authoritative file | loan_id → loan_accounts, opened_at:T, channel, updated_at:T | Unique loan_id; channel undecided/field/digital; updated_at ≥ opened_at. Operationally sensitive. Overall active/resolved state derived from episodes. Future channel decisions auditable. |
| episodes · cohort and opening obligation | case_id → recovery_cases, overdue_since:D, intake_at:T, opening_overdue_paise:M, missed_emis:I, next_followup_on:D?, resolved_at:T? | Positive opening amount, missed_emis ≥ 0, resolution ≥ intake. Unique case/overdue_since and unique case WHERE resolved_at IS NULL. Index lender/intake_at. Restricted financial history; future adjustments and dated follow-up changes. |
| risk_assessments · versioned judgement | episode_id → episodes, assessed_at:T, score:I, category, reasons:JSON, method_version, synthetic:B | Score 0–100; category low/medium/high; reasons list required. No assessment row means unassessed. Index episode/assessed_at/id for latest-at-cutoff. Restrict reasons. Later review/model versions. |
| assignments · case responsibility | case_id → recovery_cases, agent_id → agent_profiles, assigned_by → users, started_at:T, ended_at:T?, reason_code | Unique case WHERE ended_at IS NULL; end ≥ start. Index agent/start. Preserve closed rows. Service rejects overlapping historical intervals. Restricted staff activity. Later allocation recommendations. |
| field_visits · visit observation | episode_id → episodes, agent_id → agent_profiles, occurred_at:T, received_at:T, latitude?, longitude?, accuracy_m?, outcome_code, offline_id? | Coordinates/accuracy numeric (nonfinancial); lat/lon both present or both absent, ranges ±90/±180, accuracy ≥ 0. Unique agent/offline_id when supplied. Index episode/occurred_at. Restrict precise GPS, shorten its retention independently. Location is supporting evidence only. |
| borrower_notes · borrower statement | episode_id → episodes, author_id → users, visit_id? → field_visits, captured_at:T, statement, language, capture_method, offline_id? | typed/voice_transcript; unique author/offline_id when present. Validate visit belongs to same episode. Sensitive free text; restrict access and support redaction. Later reviewed transcription. |
| payments · receipt lifecycle | episode_id → episodes, amount_paise:M, currency, status, provider, provider_tx_ref?, request_key, initiated_at:T, verified_at:T?, synthetic:B | Amount > 0, INR. Unique lender/request_key and lender/provider/provider_tx_ref when set. Status pending/failed/confirmed. Confirmed requires verified_at ≥ initiated_at and provider reference; other states have null verification. Index episode/verified_at. Sensitive identifiers excluded from read DTOs. Future reversal ledger. |
| promises · commitment | episode_id → episodes, owner_id → users, amount_paise:M, due_on:D, created_at:T, status, status_at:T | Amount > 0; status upcoming/fulfilled/broken/cancelled, status_at ≥ creation. Index episode/due_on and owner/status. Restrict financial details. Future payment-to-promise matching and full status history. |
| audit_logs · attributable action | case_id? → recovery_cases, actor_id? → users, actor_kind, action, occurred_at:T, target_type, target_id, request_ref?, safe_details:JSON | User actors require actor_id; system actors labeled explicitly. Index case/time and lender/request_ref. Append-only; allowlisted detail fields; exclude note text, GPS, contact values, tokens and full payloads. Later tamper-evident archival. |


### Deferred tables and controls

**Implementation boundary.** The foreign keys, uniqueness rules, scalar checks and lookup indexes in the foundation dictionary run in SQLite. The ORM converts aware timestamps to fixed-width UTC text. SQLite triggers protect audit rows against update, deletion and replacement and reject changes to an episode's opening amount. Agent and Level-2 Manager users require a branch. Assignment and episode partial unique indexes allow only one open row per case while retaining closed rows. The optional note-to-visit reference checks both the visit and its episode.

The following transaction and reporting rules describe future services. They include role and reporting-hierarchy validation, historical interval overlap detection, authorized status transitions, audit detail allowlists, account-reference canonicalization and gateway verification. The schema stores lender account references as supplied, including leading zeros. A payment row records verification metadata. Verifying a provider's claim requires the later payment integration.

**Using relationships.** A mapped column such as `LoanAccount.principal_paise` stores one field. An ORM relationship such as `Borrower.loans` loads related rows through their foreign keys. Follow `account.recovery_case.episodes` to reach receipts, promises and assessments for each delinquency. These collections load on access within a session. Iterating through 100 borrowers and accessing each loan collection separately could issue 101 queries. A future list endpoint can batch those reads with `selectinload(Borrower.loans)`.

These rows use the same ID, lender FK, nullability and restrictive deletion conventions. Their introduction depends on a reviewed workflow.

| Table and purpose | Fields beyond common keys | Constraints, indexes, sensitivity and extension |
|---|---|---|
| payment_events · provider receipt attempts | payment_id → payments, provider, event_ref, received_at:T, verified_at:T?, outcome, payload_digest | Unique lender/provider/event_ref; index payment/time. Outcome received/accepted/rejected. Validate provider matches payment. Store digest and minimal metadata; retain for reconciliation. Later signature verification and reversal event types. |
| contact_logs · human call/contact attempts | episode_id → episodes, user_id → users, channel, occurred_at:T, outcome, offline_id? | Channel call/field; unique user/offline_id when present, index episode/time. Restricted history; borrower statements live in notes. Future approved outcome codes. |
| communication_logs · outbound delivery and limits | episode_id → episodes, recipient_ref, channel, template_ref, request_key, requested_at:T, sent_at:T?, status, policy_version | Unique lender/request_key; index recipient_ref/channel/requested_at. Channel sms/whatsapp/email; status queued/blocked/sent/delivered/failed. Delivery requires send time. Restrict recipient reference; avoid raw destinations/bodies. Later provider receipts. |
| disputes · review ownership | case_id → recovery_cases, opened_at:T, reason_code, owner_id → users, status, reviewer_id? → users, closed_at:T? | open/in_review/closed; closed requires reviewer and close time ≥ opening. Index owner/status. Sensitive; retain review trail in audit events. Later evidence store. |
| note_analyses · optional contextual annotation | note_id → borrower_notes, model_version, analyzed_at:T, sentiment, intention?, confidence, review_status, reviewer_id? → users | Unique note/model_version for the prototype; sentiment positive/neutral/negative/unknown, intention self_reported_willing/uncertain/unknown, confidence numeric 0–1, review pending/accepted/rejected. Reviewed rows require reviewer. Index note/time. Derived sensitive data expires or is redacted with the note under policy. Later reviewed aggregate views. |

## Transaction and reporting rules

- **Case lifecycle.** No eligible episode → open an episode on overdue intake. Open → resolved only after verified full settlement against its opening obligation. A later delinquency opens a fresh episode. Partial recovery leaves the episode active. Close any active assignment when resolving; record both transitions. Dispute state is independent. Hold disputed recovery actions pending manager review; do not erase receipts.
- **Money.** All persisted amounts in INR paise. Outstanding at cutoff = episode opening overdue minus confirmed receipts verified by cutoff. Derive current case status from whether an episode remains open, and historical status from intake/resolution instants. Seeded confirmations carry synthetic provenance. Real confirmations require gateway verification in a later service. Initiation and agent declarations cannot confirm payment. Handle two different provider events for one transaction by permitting only one effective confirmation: conditional update plus event deduplication and audit insert in one transaction. Reject or quarantine overpayments, amount/currency/reference mismatches and conflicting duplicates for reconciliation. Never silently clip or double-count. Refunds, waivers, interest accruals and chargebacks require approved adjustment semantics before enabling them.
- **Reporting boundary.** Filter episodes by intake in the reporting window, including unassigned cases. Each selected opening obligation contributes once. If a case has two episodes in the same window, count distinct cases for case metrics and both openings for money metrics. Filter receipts by episode and verification time. Compute outstanding ageing only on open episodes, using the business date at cutoff minus the oldest overdue due date (first late day = 1; store overdue_since as that due date in this design). Select latest eligible risk assessment and assignment as of cutoff, breaking assessment timestamp ties by ID. Credit a visit to its recorded agent and a confirmed receipt to the assignment effective at verification; show unallocated receipts separately. Promise status for a historical cutoff requires dated transitions in audit history; if no reliable historical state exists, expose unavailable rather than projecting today's status backwards.
- **History and imports.** Keep opening obligations immutable. Intake replay cannot overwrite receipt-derived balances. Resolve and reopen under a transaction; use database uniqueness as final protection. Closing an old assignment and inserting its replacement must succeed or roll back together. Use half-open assignment intervals [start,end). A repeated offline key with identical content returns the prior result; conflicting content is a reviewable conflict. Store both occurrence and ingestion times; flag device-clock anomalies.
- **Default classification.** Missed EMI count is a nonnegative observation. Later lender policy supplies versioned threshold, comparison operator and effective dates, with the input count and policy version recorded on each decision. Confirm whether “more than N” or “at least N” is intended. No hardcoded classification or escalation threshold.
- **Times.** Accept timezone-aware datetimes, normalize to UTC on write, serialize with Z. With SQLite use a tested SQLAlchemy adapter storing fixed-width UTC ISO text for ordering and restoring timezone-aware Python objects. Date-only promise due dates remain dates. Use Asia/Kolkata midnight boundaries for report dates; convert the inclusive end date to the next exclusive midnight.
- **Access and retention.** Backend authorization must scope both the query and its result by lender, branch and assignment. Agents see their authorized work, managers their approved hierarchy and executives approved aggregates. Real data waits for authorization, encryption/key management, log filtering, operational access controls and approved retention schedules. Use masked display names/account suffixes on read APIs; access raw notes and precise locations only where explicitly authorized. Audit queries and exceptional access. No unrestricted borrower directory.
- **Contact policies.** Before dispatch, evaluate approved local quiet hours, consent/opt-out, active disputes and frequency caps across channels for the same recipient. Reserve a contact attempt atomically before external delivery; retries share its idempotency key. Policy values and legal review belong to the lender. Documenting these controls does not certify regulatory compliance.
- **AI boundaries.** Sentiment and repayment intention describe a particular note and uncertainty. Aggregate reviewed annotations through borrower city/state, suppress small groups under an approved threshold and exclude raw notes from aggregate outputs. Geographical snapshots would be needed for historically reproducible region reports. No automated adverse treatment, prioritization or escalation from sentiment, language, geography or sensitive traits.
- **SQLite → PostgreSQL.** Use sync SQLAlchemy per-request sessions and Alembic metadata in later phases. Enable SQLite foreign keys on every connection; use integer/check constraints (including integer storage class where SQLite affinity alone is insufficient) and partial unique indexes. SQLite serializes writers and schema changes can require table rebuilds. On PostgreSQL use BIGINT, TIMESTAMPTZ and equivalent constraints; consider exclusion constraints for nonoverlapping intervals. Test Alembic upgrades on disposable databases of both engines, then backfill/export-import in FK order and reconcile row counts, uniqueness, balances and UTC round trips before cutover.
- **Read performance.** Page on indexed allowlisted fields with a stable ID tiebreaker. Batch-load related rows or use grouped subqueries; aggregate receipts before joining visits/promises, or one-to-many joins can multiply money totals. Add indexes from measured query plans. Historical episodes add a join but keep an authoritative case trail and durable cohort denominator.

**For team review.** Confirm account-key canonicalization, episode identity when a due date is corrected, servicing adjustments, scope and retention policies, and historical promise and agent attribution before implementing intake or reporting. Evolve the installed schema through a new revision.

