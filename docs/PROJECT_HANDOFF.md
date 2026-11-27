# Cynora project handoff

**Reconciled:** 2026-11-27, OpenCode session. Supersedes the 2026-11-26 entry for verification state; earlier entries remain as history.
**Purpose:** Give Codex/OpenCode a precise resume point, including unfinished work. This is a working-tree snapshot, not release approval.

## Product and approved decisions

**Cynora — The art of canine competition** is a professional dog-show operations system. The user approved the ivory `#E8E0D2`, gold `#B89A5A`, Deep Atlas Navy `#0E1D61` palette; Bricolage Grotesque headings, Figtree body/UI, and Geist Mono identifiers; and implementation of the broader frontend using Astryx conventions.

The original Unicorn Big Screen Remix scene is preserved with title “Cynora.” and tagline “The art of canine competition.” The app still imports the older local adaptation (`client/src/assets/home-atlas-entrance.webm` and `home-atlas-poster.webp`); the matching latest export has not been integrated.

Do not invent or enforce show rules. Official per-show class eligibility, class precedence, Bred in India and Champion evidence, award progression/edge cases, role-to-show permissions, and official document requirements remain unresolved. Judges decide subjective placements; software may validate approved eligibility and record the human decision. KCI/Madras schedule-derived templates remain draft references unless the user approves them for a particular show.

## Git snapshot and preservation

- Branch `main`, based on `origin/main`; **13 commits total**, **12 ahead**, not behind, unpushed. Latest: `fd80501 fix(server-shows): omit creator data from public reads`. The baseline is `1d763a4`; the preceding 11 backend commits are listed in `git log -13 --oneline`.
- Rechecked `git status --short --branch` on 2026-11-26. Preserve every entry below. Do not reset/revert/stash/clean, switch branches, or stage unrelated files.
- **Modified tracked paths:** `QUICK_START.md`, `README.md`, `SEED_USERS.md`, `SETUP.md`, `START_ALL.sh`, `START_APPLICATION.sh`, `client/package-lock.json`, `client/package.json`, `client/src/App.tsx`, `client/src/index.css`, `client/src/main.tsx`, `client/src/pages/AwardJudgingPage.tsx`, `client/src/pages/DashboardPage.tsx`, `client/src/pages/DogListPage.tsx`, `client/src/pages/LoginPage.tsx`, `client/src/pages/ShowDetailsPage.tsx`, `client/tailwind.config.js`, `docker-compose.yml`, `docs/INSTALL_POSTGRESQL.md`, `docs/PGADMIN_CONNECTION.md`, `docs/PGADMIN_SETUP.md`, `docs/QUICKSTART.md`, `docs/QUICK_SETUP_WITH_DOCKER.md`, `docs/README.md`, `docs/SETUP.md`, `docs/TROUBLESHOOTING.md`, `server/.env.example`, `server/prisma/schema.prisma`, `server/src/controllers/awardController.ts`, `server/src/controllers/registrationController.ts`, `server/src/routes/awards.ts`, `server/src/routes/registrations.ts`.
- **Untracked paths:** `AGENTS.md`, `client/AGENTS.md`, `client/GEMINI.md`, `client/src/assets/`, `client/src/astryx-themes.ts`, `client/src/components/HomeEntrance.tsx`, `client/src/pages/ShowResultsPage.tsx`, `client/src/pages/judging/`, `client/src/services/resultService.ts`, `client/src/themes/`, `client/src/visual-check.tsx`, `client/themes/`, `client/visual-check.html`, `docs/PRD.md`, `docs/PRISMA_MIGRATIONS.md`, `docs/PROJECT_HANDOFF.md`, `docs/STITCH_PROMPT.md`, `docs/prds/`, `server/prisma/migrations/20261126000200_award_same_show_integrity/`.
- The snapshot contains source, docs, generated assets, a migration, and temporary visual-check harness files. Inspect each diff before staging; do not commit just to make incomplete work look finished. Small commits are appropriate only after review, and must use explicit paths.

## Agent coordination at handoff

Codex and OpenCode use different agent managers/tools; agent context windows do not isolate the shared working tree. **No agent-manager status tool is available in this handoff view**, so “active” below means the latest user/agent assignment report, not an independently queried live process. On OpenCode resume, inspect OpenCode’s own agent manager and ask each reported agent for its exact status, current file scope, and blocker before assigning overlapping work.

| Role / agent report | Latest task and state | Evidence / next coordination |
|---|---|---|
| Lead orchestrator | Coordinate independent tasks, serialize dependencies, integrate/review diffs | Continue after checking agent manager; avoid shared-file collisions. |
| Frontend designer | Cynora design contract and approved palette/type direction | Reported complete. No new direction decision is needed. |
| Frontend supervisor/reviewer | Source-level integration review | Latest review reported complete; it flagged nested `<main>` landmarks, DogList token cleanup, Results review, and ShowDetails retry/landmarks. Re-review only after those patches land. No rendered whole-app review is established. |
| Dashboard/Login agent | AuthContext login and date-only dashboard date fixes | Reported complete. Source recheck confirms Login calls `useAuth().login` and Dashboard has date-only parsing. This is source evidence, not runtime verification. Both page roots still contain `<main>` according to source inspection; remove nested main landmarks as a separate pending fix. |
| Averroes, DogList frontend agent | Removed the nested `<main>` landmark and cleaned up theme-token usage | Latest user/agent update reports this work complete. Source recheck confirms DogList no longer contains a `<main>` root and the previously flagged stone utility classes are gone. Remaining neutral gray utilities should be checked against the theme during frontend review. |
| Hooke, Results feature agent | Added results page, service, route, and navigation | Reported implementation complete; files are present and route is mounted at `/show/:showId/results`. Results endpoint is provisional and admin-only. Frontend supervisor/source review is still required; do not imply publication readiness. |
| Nash, ShowDetails agent | Remove nested landmarks and add retry action | Nash reports completion; diff review remains pending. This is the latest status and supersedes the prior source snapshot that showed three `<main>` roots. |
| Judging and dog-record feature agents | Implemented their page slices | Reported complete; implementation is in modified `AwardJudgingPage.tsx` and `DogListPage.tsx`. Do not consider accepted until integration reviewer checks current diffs and relevant behavior. Judging recipient replacement remains non-atomic per agent report. |
| Wegener, backend supervisor | Read-only backend/domain audit | Latest report found registration empty-string validation regression and reviewed the authorization/rule/migration risks. Supervisor review is required for the correction and migration; recheck availability in manager. |
| Aristotle, registration validation agent | Allow empty optional `ownerAddress` and `ownerPhone` values | Latest update reports the fix complete; source recheck confirms `databaseText.allow('')` in create and update validation schemas. It remains **pending supervisor review and focused tests**, not accepted. Do not change legacy eligibility in this slice. |
| Pauli, schema/migration agent | Same-show award-registration database invariant | Reported migration/schema changes complete; Prisma validation was not run and migration was not deployed. Pending review and Prisma validation. Never run against user data. |
| Backend commit coordinator | Frequent small backend commits | Latest verified commit is `fd80501`; earlier coordinator reported 11 backend commits plus this commit (12 post-baseline). No later commit appears in the rechecked log. Keep future commits scoped and reviewed. |
| Markdown recorder | Update `AGENTS.md` and this handoff only for quota-resilient OpenCode continuity | This documentation task is in progress at capture. No source/Git edits or commit. |

These states come from messages/assignment reports and direct source/Git checks; they do not prove which subagents are currently executing. Agent completion reports are not code review.

### 2026-11-27 OpenCode reconciliation (quota-blocked agent respawn)

- **Agent-manager check:** OpenCode has no separate live agent-status facility in this session. Two subagents were dispatched (frontend code-reviewer, backend/migration database-reviewer) and **both failed immediately** with a provider usage-limit error, not with a task result. No Codex agent was reused, assumed, or carried over.
- **Blocker (exact):** `Free usage limit reached. Connect a provider or subscribe to OpenCode Go to keep going, or switch models.` This is the hard wind-down trigger. **Agent respawn was attempted and is blocked; do not retry until the user resolves usage/credits.** The handoff was therefore written directly, not through a recorder agent.
- Work done directly in this session (no agents): state recovery, show API contract verification, build/typecheck repair, three-size Firefox screenshots of the dashboard and login, and one reviewed source fix.

## Current feature and verification state

- **Shell/theme:** Shared Astryx shell/theme work is reported complete. As of 2026-11-27 the whole client passes `npx tsc --noEmit` and `npm run build` in this session (exact output recorded below); earlier failures came from superseded legacy pages that are no longer routed. Astryx styling/render integration was re-verified with `astryx doctor --built dist` and three-size Firefox screenshots.
- **Dashboard/Login:** auth-context login, date-only dashboard formatting, and nested-main cleanup are reported complete. Source recheck confirms `LoginPage` calls `useAuth().login` and Dashboard parses date-only values without the UTC day-shift pattern. Runtime sign-in, error paths, and current responsive behavior still need verification.
- **Dog records/entries:** page implementation and Averroes’s nested-main/theme-token cleanup are reported complete. Source recheck confirms no DogList `<main>` root and no previously flagged stone utility classes; reviewer should finish token consistency review. Aristotle’s owner-field empty-string fix is present but pending backend supervisor review and focused tests. Registration class logic remains non-authoritative until official rules are confirmed.
- **Show details:** Nash reports nested-landmark removal and retry action complete. The prior source inspection showing three `<main>` roots predates that patch; review Nash’s diff before accepting the update.
- **Judging:** page implementation is reported complete, limited to the API's currently exposed outcomes. Agent noted changing a recipient requires delete then recreate and is not atomic. Award completeness/progression and correction history are not established.
- **Results:** Hooke added page/service and mounted route; current API supplies provisional records and is admin-only. Frontend supervisor/source review and end-to-end access/error review remain. This is not a published-results workflow.
- **Backend security and domain:** `fd80501` removes creator identity from public show reads. Broader public/private policy and show-scoped authorization remain unresolved. Legacy overlapping age-class logic, entry snapshots/audit, delete/archive semantics, full award types/progression, and personal-data scoping remain material issues; see `docs/prds/identity-permissions-audit.md`, `docs/prds/competition-rules.md`, and `docs/prds/judging-awards.md`.
- **Same-show migration:** schema and `20261126000200_award_same_show_integrity` migration are present but uncommitted, Prisma-unvalidated, and undeployed. The SQL preflight is intended to abort if cross-show rows exist; review schema/SQL and validate locally without connecting to user data before any deployment decision.
- **Opening effect:** the Unicorn source scene is current, but the local asset names above still point to an older export. Integrate the correct export, then verify playback, poster fallback, reduced motion, and responsive crop.
- **Screens still absent/incomplete:** show creation/administration, official reports/documents, and the end-to-end show setup → entries → human judging → results → official output flow are not complete merely because API endpoints or dormant page files exist.

## Next actions, in order

1. **Resume safely:** in OpenCode, inspect its agent manager and collect live status, blocker, and owned paths from each agent. Confirm whether DogList cleanup and registration validation correction are still active. Do not duplicate either task.
2. **Review frontend integration:** inspect Nash’s ShowDetails landmark/retry diff and Hooke’s Results page/service/route, then report acceptance gaps to the frontend supervisor. Feynman owns the typed show API contract cleanup in `showService.ts`, `DashboardPage.tsx`, and `ShowDetailsPage.tsx`; avoid editing those files until that assignment completes or is explicitly rescheduled.
3. **Review registration validator correction:** verify blank optional owner fields remain accepted by both create and update schemas, then run focused safe validation/tests if available. Wegener should review before the registration slice is accepted.
4. **Review same-show schema/migration:** run Prisma schema validation if dependencies are already available; inspect migration ordering/SQL and preserve the preflight. Do not deploy or connect to production/user data.
5. **Integrate the matching Unicorn export** and replace the stale local asset only after confirming the exact export, then render-check the app.
6. **Continue dependency-aware feature work:** first settle access and official schedule decisions; then contracts and show setup; then dog/entry lifecycle; then judging/awards; then result publication; then official documents/reports. Independent UI/document tasks may run in parallel only with disjoint paths and settled contracts.
7. **Capture exact verification output** for client/server typecheck/build, focused tests, browser review, accessibility, and Prisma validation. Do not claim a pass when a check was not run.

### Hard quota wind-down rule (user instruction)

When the user or interface reports about **2% quota remaining**, immediately stop starting features or agents and pause implementation. Ask/collect every active agent’s exact current status, changed files, blocker/dependency, and verification performed; update this handoff immediately with the precise incomplete point and next action so OpenCode can resume. Do not spend the remaining quota on new feature work. If the coding agent cannot see quota telemetry, the user’s report is the trigger. Never commit incomplete code merely to claim progress; preserve all working-tree content. When resuming, OpenCode must inspect its own agent manager/status because Codex/OpenCode agent tools and live state differ.

## Verification evidence and limits

- Latest direct checks for this handoff: `git status --short --branch`, `git log -13 --oneline --decorate`, source inspection of relevant pages/controllers, and `git diff --check`. The commit count/tip and current path inventory above are direct Git evidence.
- The frontend page/supervisor/backend agent outcomes in the table are agent-reported unless specifically described as source-checked. Whole-app browser review is still not established; two planned supervisor/DB review subagents could not run because the provider usage limit blocked every dispatch.
- Earlier user-reported Firefox checks at 375×812, 768×1024, and 1440×1000 used mocked data and an earlier Dashboard implementation; they do not verify current pages.

### Checks actually run 2026-11-27 (exact commands and results)

Run from `client/` with the already-installed `node_modules`; no packages were installed.

- `npx tsc --noEmit` → **TSC_EXIT:0**, no output (pass). Required first removing six superseded legacy pages that were still unrouted but still compiled, and adding `client/src/vite-env.d.ts` with `/// <reference types="vite/client" />` (previously `import.meta.env` in `src/services/api.ts` failed with TS2339). The six removed pages were `Awards.tsx`, `Dashboard.tsx`, `Dogs.tsx`, `Registrations.tsx`, `Reports.tsx`, `Shows.tsx`; none is imported anywhere (confirmed by grep), and `client/src/App.tsx` routes only `LoginPage`, `DashboardPage`, `ShowDetailsPage`, `DogListPage`, `AwardJudgingPage`, `ShowResultsPage`.
- `npm run build` → **BUILD_EXIT:0**, `✓ built in 18.54s`, emits `dist/assets/index-9CKfUIj4.js` (1,161.64 kB, 371.26 kB gzip) and `home-atlas-entrance-DN_1X7Xb.webm` (571.74 kB); only the pre-existing >500 kB chunk-size warning remains.
- `npx astryx doctor --built dist` → **DOCTOR_EXIT:0**, `pass: 27, warn: 0, fail: 0, info: 10`, `All checks passed`.
- `git diff --check` → **DIFFCHECK_EXIT:0**.
- `npm run lint` → **LINT_EXIT:2**, fails because ESLint has no configuration file in this project (pre-existing; no `.eslintrc*`/`eslint.config.*` exists). Not a regression from these changes.
- Browser evidence: Firefox headless screenshots of the running Vite dev server (`npm run dev -- --host 127.0.0.1 --port 5173`) at `--window-size` 1440×1000, 768×1024, 375×812 for `/login` and for the mocked-data dashboard harness `/visual-check.html`. The images were opened and reviewed. Limitations: the dev server was stopped afterwards; `/visual-check.html` is a harness that wraps `DashboardPage` in `MemoryRouter` + the Cynora Theme (updated this session to also import Astryx core CSS, fonts and `Theme`, because without them the harness rendered unstyled), and it mocks `/shows` through `api.defaults.adapter`; therefore it does not exercise AppShell, auth, ShowDetails, Judging, Results or the real API.

- At this update, registration source shows `.allow('')` for optional owner address/phone, and DogList has no `<main>` root or the previously flagged stone utilities. These confirm code presence only, not passing focused tests or supervisor acceptance. Prisma validation remains not run.

### Not verified / blocked

- Server checks remain impossible here: `server/node_modules` is absent (no `prisma` or `tsc`), so `prisma validate`, `tsc` and any Joi runtime test for the controller could not be run. Nothing was installed.
- `server/prisma/migrations/20261126000200_award_same_show_integrity` was read, not deployed and not connected to any database. Its SQL preflight aborts on cross-show awards, then adds `registrations_showId_id_key` and swaps the award FK to `(showId, registrationId)`.
- No Playwright/browser tooling is installed, so no interactive E2E or accessibility audit was run; screenshots are static renders only.
- **The Unicorn export search found no `Cynora`-titled asset anywhere on disk** (searched `~/Downloads`, the whole home tree, browser download history for Brave and Firefox, and shell history). The four available exports are `home_atlas_entrance_v100.(webm|mp4)` and `home_big_screen_v110.webm` plus `home_big_screen_v110(1).webm`. Frame extraction at 0.5s/2.0s/4.0s shows every one of them still renders the words **“Dog Show”** on screen, and `HomeEntrance.tsx` still points at the older `client/src/assets/home-atlas-entrance.webm` / `home-atlas-poster.webp`. The reported but unseen “Cynora.” scene export must be re-exported from Unicorn Studio and placed on disk before any asset can be swapped; do not fabricate or overlay the title.

## Documentation index

- [Product requirements](PRD.md) and [feature PRDs](prds/README.md)
- [Prisma migration procedure](PRISMA_MIGRATIONS.md)
- [Design reference](STITCH_PROMPT.md) (historical; implementation is authorized)
- [Documentation/setup index](README.md)

## Latest integration checkpoint

This checkpoint supersedes the earlier pending landmark notes below; prior entries remain as history and retain their evidence labels.

- **Results landmark:** Integration changed the Results page root from nested `<main>` to a labeled `<section>` before Hooke confirmed the updated wrapper. Hooke reports the Results page now uses a labeled section with its heading hierarchy intact. This is agent-reported completion; frontend-supervisor/source review and runtime verification remain pending.
- **Registration validation:** Wegener, backend supervisor, approved Aristotle’s optional `ownerAddress`/`ownerPhone` empty-string Joi validation patch **by inspection**. The source contains the allowance in create/update schemas. Runtime/Joi validation was unavailable, so no runtime test pass is claimed.
- **Show details:** Nash reports completing nested-landmark removal and adding a retry action in `ShowDetailsPage.tsx`. Diff review is still pending. This replaces the earlier note that Nash was currently assigned; inspect the diff before accepting it.
- **Typed show API contract:** the cleanup is present and was verified 2026-11-27 by direct comparison with `server/src/controllers/showController.ts` (`getShows` and `getShow` select exactly the `ShowResponse` fields; `ShowType` is `CHAMPIONSHIP|OPEN|SPECIALTY` and `ShowStatus` is `UPCOMING|OPEN_FOR_ENTRIES|ONGOING|COMPLETED`, matching `server/prisma/schema.prisma`). The only remaining mismatch is `createdBy`, which `getShows`/`getShow` intentionally omit but the controller returns on create/update, so it stays optional in the type and unused by current pages. All callers typecheck and the build passes. Result records in `ShowResultsPage`/`resultService.ts` were also verified against `server/src/controllers/resultController.ts` (same 11 `ResultAwardType` values, same fields, `results` route is `authenticate` + `authorize('ADMIN','SUPER_ADMIN')`).
- **Still outstanding:** DogList’s Averroes cleanup is reported complete, with source evidence noted above. The same-show migration remains unvalidated by Prisma and undeployed. The opening effect is **blocked on a fresh Unicorn export** (see “Not verified / blocked” above — no Cynora-titled export exists on disk yet). Official class/award rules and access-policy decisions remain unresolved. The client `dist/` build output is now present locally but is not committed; the migration is not deployed and no database connection was made.
- **Handoff rule:** At about 2% quota remaining, wind down immediately: stop new features/agents, collect exact active-agent status/blockers, update this handoff for OpenCode, and preserve incomplete working-tree changes without a progress-only commit. OpenCode must check its own agent manager because Codex/OpenCode live agent tools differ.

### Source edits made 2026-11-27 (uncommitted)

- `client/src/pages/DogListPage.tsx`: roster search compared non-string values directly (`value.toLocaleLowerCase()`), which is a TypeError for any record where `breed`/`exhibitNumber`/`ownerName`/`dogName` is not a string; wrapped the compared value in `String(...)`. Kept the change to one expression; no behavior change for string data.
- `client/src/visual-check.tsx`: added Astryx core CSS, `@fontsource-variable` imports, and the Cynora `Theme` wrapper so the harness renders in the approved fonts/palette instead of unstyled. Harness only; not routed by `App.tsx`.
- Removed six unreachable legacy pages (see the typecheck note) — the working-tree state is authoritative: they are reported as `D` in `git status` and are recoverable from `git checkout` if any is wanted back.
