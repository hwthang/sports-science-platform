# SSP — Specification Update

| Document Information | Value |
|---|---|
| Date | 17 December 2026 |
| Reviews | `project-context-and-technical-spec.md` v1.0, `mvp-domain-spec.md` v1.0 |
| Status | Partly applied — context spec updated to v1.1; domain spec unchanged |

Status of each item: **Proposed** (needs a decision), **Confirmed** (agreed, not yet written into the original spec), **Applied**, **Deferred** (postponed).

---

## 1. Facts to update (spec is behind the repository)

| ID | Spec section | Spec says | Current state | Proposed change | Status |
|---|---|---|---|---|---|
| U-01 | Context 2.2 | No versions | Java 17, Spring Boot 4.2.0, Angular 22, TypeScript 6, Tailwind CSS 4, Vitest | Add versions and the two missing tools | Proposed |
| U-02 | Context 2.3 | Initial tree | `web/src/app/pages/landing/` exists, with route `''` and a fallback redirect | Update the tree | Proposed |
| U-03 | Context 7 | Phase 1 "In progress" | Backend and web are scaffolded; `main` and `dev` exist; `main` rejects direct pushes | Mark phase 1 done once U-09 and U-10 are settled | Proposed |

## 2. Spec and code disagree (decide which one is right)

| ID | Topic | Spec | Code | Recommendation | Status |
|---|---|---|---|---|---|
| U-04 | Database name | `sportsci` | `demo-ssp` | Keep the code: `demo-ssp` | Applied |
| U-05 | DB username | `${DB_USERNAME:postgres}` | `postgres` hard-coded | Keep the code: `postgres` set in `application.yaml` | Applied |
| U-06 | `ddl-auto` | `update` | `none` | Keep the code: `none` | Applied |
| U-07 | Flyway | Planned | Not in `pom.xml` | Keep the code: spec records Flyway as planned, not added | Applied |
| U-08 | `driver-class-name` | Set | Not set | Keep the code: removed from the spec | Applied |
| U-09 | Maven Wrapper | `mvnw`, `.mvn/` are part of the tree | Excluded by the root `.gitignore`, so not in the repository | Remove the three ignore lines and commit the wrapper | Proposed |

## 3. Git workflow

| ID | Topic | Spec (Context 6) | Current practice | Recommendation | Status |
|---|---|---|---|---|---|
| U-10 | Source-branch restriction | GitHub must block `dev` → `main` | No `.github/` workflow in the repository | Keep current practice: convention only, no CI check | Applied |
| U-11 | Merging into `dev` | Through pull requests | Local `git merge --no-ff`, then push | Keep current practice: direct merge into `dev` | Applied |
| U-12 | Branch names | `feature/`, `bugfix/`, `hotfix/` | `feat/`, `fix/`, `docs/` (git-workflow skill) | Keep current practice: `feat/`, `fix/`, `docs/` | Applied |
| U-13 | Flow description | Does not say where branches start | Branch from `main`; merge into `dev` to verify; pull request from the same branch into `main` after verification and passing tests | Flow written into Context 6.3 | Applied |
| U-29 | Solo development | Feature branches; `dev` must not be merged into `main` | Work directly on `dev` | Commit to `dev`; pull request `dev` → `main`. Replaces U-10 to U-13 | Applied |

Force-push blocking, deletion restriction and bypass settings on `main` were not verified.

## 4. Domain gaps to close before database design

| ID | Gap (Domain spec) | Proposal | Status |
|---|---|---|---|
| U-14 | D-012: repeated measurements are undecided | Allow several attempts, with an attempt number; analysis picks the best or average per metric | Deferred |
| U-15 | Metric has no "better" direction, so trends cannot be read (lower sprint time is better, higher jump is better) | Add `better_direction`: HIGHER, LOWER, NEUTRAL | Deferred |
| U-16 | Rule 5.4 requires constraints, but Metric has no attribute for them | Add optional `min_value`, `max_value` | Proposed |
| U-17 | Section 9 says a measurement must retain its unit; Assessment Result has no unit | Store the unit on each result | Proposed |
| U-18 | Participants and selected metrics of a session are not modeled | Add `AssessmentParticipant` and `AssessmentMetric`; a result must match both | Deferred |
| U-19 | Protocol is not linked to anything, so results cannot be compared by method | For the MVP, keep instructions and a protocol version on the metric, and copy the version to the session metric | Proposed |
| U-20 | Assessment status transitions are undefined | DRAFT → SCHEDULED → IN_PROGRESS → COMPLETED; CANCELLED from any state before COMPLETED | Proposed |
| U-21 | Changes to completed assessments must be traceable, with no mechanism | Keep the old value, new value, reason and time in a correction record | Proposed |
| U-22 | "Result" (3.4) and "Measurement" (5.5, 10) name the same thing | Use one name, `Measurement`, for the module and the entity | Proposed |
| U-23 | Team overview (FR-012) does not say who counts as a team member | Use membership on the assessment date | Proposed |

## 5. Scope alignment

| ID | Issue | Proposal | Status |
|---|---|---|---|
| U-24 | Context covers health monitoring and exercise physiology; the domain spec covers athletic performance only | State in Context 7.1 that the MVP is athletic performance monitoring | Proposed |
| U-25 | Athlete role can view own data, but authentication is deferred (D-009) and no FR covers it | Move athlete self-service after authentication | Proposed |
| U-26 | "Created by" and "Recorded by" need user accounts | Leave them out until authentication exists | Proposed |
| U-27 | Context 4 describes `MetricCalculator` and per-organization features; all four MVP metrics are directly measured and there are no organizations | Do not build either in the MVP | Proposed |
| U-28 | Metric management without authentication lets anyone edit metrics | Seed metrics with Flyway; expose read-only API in the MVP (narrows FR-004) | Proposed |

## 6. Open questions not answered by this review

- Context 9, question 9: PostgreSQL is listening on port 5432; database name and credentials were not tested.
- Context 9, question 10: the earlier Hibernate connection error was not re-tested (`DB_PASSWORD` was not set in the review shell).
- Domain D-001 to D-011 still carry proposed defaults and need confirmation.

## 7. Suggested order

1. Decide U-09 and verify the database connection.
2. Decide U-01 to U-03.
3. Confirm D-001 to D-012, U-16, U-17 and U-19 to U-28; revisit U-14, U-15 and U-18.
4. Apply the confirmed items to the original specs, then design the schema.
