# Cynora project handoff

**Reconciled:** 2026-11-27, OpenCode session. Supersedes the 2026-11-26 entry for verification state; earlier entries remain as history.
**Purpose:** Give Codex/OpenCode a precise resume point, including unfinished work. This is a working-tree snapshot, not release approval.

## Latest live checkpoint after Arendt's usage limit

- **Git:** branch `main`, **14 commits total**, **13 ahead of `origin/main`**, latest `6995ab2 docs(handoff): record 2026-11-27 OpenCode verification state`. The working tree remains modified and contains untracked files. Re-run `git status --short --branch` when resuming; older path inventories below are dated snapshots, not current.
- **Arendt:** hit the provider usage limit and left partial legacy type edits. Six old page deletions were restored; `Awards.tsx`, `Dashboard.tsx`, `Dogs.tsx`, `Registrations.tsx`, `Reports.tsx`, and `Shows.tsx` are all present in the current checkout. Git status reports none deleted.
- **Type work:** `client/src/services/awardService.ts`, `client/src/services/registrationService.ts`, `client/src/services/showService.ts`, and untracked `client/src/vite-env.d.ts` contain partial legacy typing work and need review. Presence does not mean this work is complete.
- **Type-fix state:** `Shows.tsx` now has an explicit status form type using `Show['status']`; the previous build diagnostics in legacy pages are historical. Recent edits remain unreviewed unless stated below.
- **Current build:** the latest agent-reported `npm run build` exited 0. It emitted a stale-browser-data warning and the existing >500 kB JavaScript chunk warning. This is a build result only; it does not mean the UI is complete or browser-reviewed.
- **Opening effect:** Unicorn project `XKLxCQ3y3LfFNxcjfY7v` was published in development mode with Light performance. `HomeEntrance.tsx` still loads the stale local video/poster; it has not been switched to an embed.
- **Browser tooling:** Chrome DevTools is unavailable because the configured Chrome executable is absent. Earlier Firefox captures were static renders of limited routes/mock data, not current whole-app browser QA.
- **Brave DevTools MCP:** the user approved the external config edit, and the orchestrator reports adding `--executablePath=/usr/bin/brave-browser` to `/home/aditaya/.codex/plugins/cache/ecc/ecc/2.2.3/.mcp.json`. Record as configured, not validated. Ramanujan is checking MCP reload/smoke behavior; await that report. No visual browser QA has passed.
- **Graphify:** root `AGENTS.md` now instructs agents to query/path/explain the graph for focused code questions, consult `wiki/index.md` for broad navigation if available, read `GRAPH_REPORT.md` only when appropriate, and run `graphify update .` after code edits. `graphify-out/graph.json` has been generated; it is present in the working tree.
- The latest user report says active issues are being fixed, but no current agent-manager view is available here. On resume, inspect OpenCode's agent manager and ask for exact live statuses before assigning overlapping work.

## Product and approved decisions

**Cynora — The art of canine competition** is a professional dog-show operations system. The user approved the ivory `#E8E0D2`, gold `#B89A5A`, Deep Atlas Navy `#0E1D61` palette; Bricolage Grotesque headings, Figtree body/UI, and Geist Mono identifiers; and implementation of the broader frontend using Astryx conventions.

The original Unicorn Big Screen Remix scene is preserved with title “Cynora.” and tagline “The art of canine competition.” The app still imports the older local adaptation (`client/src/assets/home-atlas-entrance.webm` and `home-atlas-poster.webp`); the matching latest export has not been integrated.

Do not invent or enforce show rules. Official per-show class eligibility, class precedence, Bred in India and Champion evidence, award progression/edge cases, role-to-show permissions, and official document requirements remain unresolved. Judges decide subjective placements; software may validate approved eligibility and record the human decision. KCI/Madras schedule-derived templates remain draft references unless the user approves them for a particular show.

## Git snapshot from 2026-11-26 (historical)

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
| Einstein, frontend supervisor/reviewer | Completed frontend supervisor report | Findings: mounted-route completeness and access-policy review remain open; `HomeEntrance` has a raw `div`/stale local media integration concern; whole-app browser review remains open. These are review findings, not proof of a passed QA. |
| Dashboard/Login agent | AuthContext login and date-only dashboard date fixes | Reported complete. Source recheck confirms Login calls `useAuth().login` and Dashboard has date-only parsing. This is source evidence, not runtime verification. Both page roots still contain `<main>` according to source inspection; remove nested main landmarks as a separate pending fix. |
| DogList implementation agent | Updated roster and responsive data presentation | Agent report: XL table with scroll cue, valid `dl`, one semantic error alert, theme/font tokens, and updated copy. Verification reported: `git diff --check` only; no browser or lint check. |
| Hooke, Results feature agent | Added results page, service, route, and navigation | Reported implementation complete; files are present and route is mounted at `/show/:showId/results`. Results endpoint is provisional and admin-only. Frontend supervisor/source review is still required; do not imply publication readiness. |
| Nash, ShowDetails agent | Retry/error/metrics changes | Agent report: implementation complete; `git diff --check` only. Supervisor review and browser verification remain pending. |
| Orchestrator, shared frontend cleanup | Dashboard, Login, AwardJudging, and Tailwind token/font changes | Local unreviewed edits include theme-token cleanup, date-only formatting, and mono-font mapping. Pending supervisor review; do not treat them as accepted. |
| Shows form typing | `Shows.tsx` status field typing fix | Diff declares form status as `Show['status']`; latest reported client build passes after fixes, with warnings noted above. |
| Judging and dog-record feature agents | Implemented their page slices | Reported complete; implementation is in modified `AwardJudgingPage.tsx` and `DogListPage.tsx`. Do not consider accepted until integration reviewer checks current diffs and relevant behavior. Judging recipient replacement remains non-atomic per agent report. |
| Wegener, backend supervisor | Completed backend supervisor report | Validation gates, access policy, and legacy class rules remain unresolved. Keep eligibility non-authoritative until show rules are confirmed; route access must be enforced by server policy. |
| Aristotle, registration validation agent | Allow empty optional `ownerAddress` and `ownerPhone` values | Latest update reports the fix complete; source recheck confirms `databaseText.allow('')` in create and update validation schemas. It remains **pending supervisor review and focused tests**, not accepted. Do not change legacy eligibility in this slice. |
| Pauli, schema/migration agent | Same-show award-registration database invariant | Reported migration/schema changes complete; Prisma validation was not run and migration was not deployed. Pending review and Prisma validation. Never run against user data. |
| Backend commit coordinator | Frequent small backend commits | Latest verified commit is `fd80501`; earlier coordinator reported 11 backend commits plus this commit (12 post-baseline). No later commit appears in the rechecked log. Keep future commits scoped and reviewed. |
| Arendt, client typing work | Partial legacy type cleanup in client services and Vite declarations | Hit the usage limit before finishing; edits need review. Six legacy page deletions were restored and all six files are present. Do not treat the partial service/declaration changes as complete. |
| Ramanujan, browser-tooling investigation | Brave-compatible Codex DevTools MCP | MCP config now includes `/usr/bin/brave-browser`; Ramanujan is checking reload/smoke behavior. Still pending validation; no visual browser QA is established. |
| Markdown recorder | Update `AGENTS.md` and this handoff only for quota-resilient OpenCode continuity | This documentation task is in progress at capture. No source/Git edits or commit. |

These states come from messages/assignment reports and direct source/Git checks; they do not prove which subagents are currently executing. Agent completion reports are not code review.

### Latest agent/orchestrator checkpoint

- **DogList:** the agent reports an XL-width table with a scroll cue, valid description-list markup, one semantic error alert, theme/font-token use, and refreshed labels/copy. Its only reported check was `git diff --check`; no browser or lint run. This does not establish a visual pass.
- **ShowDetails:** the agent reports retry action, error handling, and operational metrics. Its only reported check was `git diff --check`; supervisor review and browser verification are still needed.
- **Pending supervisor review:** local orchestrator edits to `DashboardPage.tsx`, `LoginPage.tsx`, `AwardJudgingPage.tsx`, and `tailwind.config.js` cover theme-token cleanup, date-only formatting, and mono-font mapping. Keep these explicitly unreviewed until Einstein or another supervisor checks their diffs.
- **Supervisor findings:** Einstein's completed frontend report leaves route/access-policy review and browser review open and notes the `HomeEntrance` raw-`div`/media integration concern. Wegener's completed backend report leaves validation gates, access policy, and legacy class rules unresolved.
- **Tooling:** the approved Brave executable configuration is recorded below. Ramanujan is checking reload and smoke behavior; until the agent reports success, treat the DevTools MCP as unvalidated and do not claim browser QA.
- **Overall state:** frontend work remains incomplete and partly unreviewed. A reported production build pass does not mean the overall UI is finished.

### 2026-11-27 OpenCode reconciliation (quota-blocked agent respawn)

- **Agent-manager check:** OpenCode has no separate live agent-status facility in this session. Two subagents were dispatched (frontend code-reviewer, backend/migration database-reviewer) and **both failed immediately** with a provider usage-limit error, not with a task result. No Codex agent was reused, assumed, or carried over.
- **Blocker (exact):** `Free usage limit reached. Connect a provider or subscribe to OpenCode Go to keep going, or switch models.` This is the hard wind-down trigger. **Agent respawn was attempted and is blocked; do not retry until the user resolves usage/credits.** The handoff was therefore written directly, not through a recorder agent.
- Earlier work in that session included state recovery, show API contract work, build/typecheck attempts, Firefox static captures, and a source fix. The new partial type work and current diagnostics below supersede the earlier pass claims; do not infer the previous build state still holds.

## Current feature and verification state

- **Shell/theme:** Shared Astryx shell/theme work is reported complete. An earlier whole-client typecheck/build passed only while the six legacy pages were absent; those pages are now restored, and the latest `npm run build` fails during TypeScript checking as detailed below. Do not claim the current client build passes. Astryx Doctor and earlier Firefox captures are historical checks, not current whole-app browser QA.
- **Dashboard/Login:** auth-context login, date-only dashboard formatting, and nested-main cleanup are reported complete. Source recheck confirms `LoginPage` calls `useAuth().login` and Dashboard parses date-only values without the UTC day-shift pattern. Runtime sign-in, error paths, and current responsive behavior still need verification.
- **Dog records/entries:** page implementation and Averroes’s nested-main/theme-token cleanup are reported complete. Source recheck confirms no DogList `<main>` root and no previously flagged stone utility classes; reviewer should finish token consistency review. Aristotle’s owner-field empty-string fix is present but pending backend supervisor review and focused tests. Registration class logic remains non-authoritative until official rules are confirmed.
- **Show details:** Nash reports nested-landmark removal and retry action complete. The prior source inspection showing three `<main>` roots predates that patch; review Nash’s diff before accepting the update.
- **Judging:** page implementation is reported complete, limited to the API's currently exposed outcomes. Agent noted changing a recipient requires delete then recreate and is not atomic. Award completeness/progression and correction history are not established.
- **Results:** Hooke added page/service and mounted route; current API supplies provisional records and is admin-only. Frontend supervisor/source review and end-to-end access/error review remain. This is not a published-results workflow.
- **Backend security and domain:** `fd80501` removes creator identity from public show reads. Broader public/private policy and show-scoped authorization remain unresolved. Legacy overlapping age-class logic, entry snapshots/audit, delete/archive semantics, full award types/progression, and personal-data scoping remain material issues; see `docs/prds/identity-permissions-audit.md`, `docs/prds/competition-rules.md`, and `docs/prds/judging-awards.md`.
- **Same-show migration:** schema and `20261126000200_award_same_show_integrity` migration are present but uncommitted, Prisma-unvalidated, and undeployed. The SQL preflight is intended to abort if cross-show rows exist; review schema/SQL and validate locally without connecting to user data before any deployment decision.
- **Opening effect:** Unicorn project `XKLxCQ3y3LfFNxcjfY7v` was published in development mode with Light performance. The app is not embedding that project; `HomeEntrance.tsx` still points to the stale local video and poster. Integrate/switch only after confirming the intended embed configuration, then verify playback, fallback, reduced motion, and responsive crop.
- **Screens still absent/incomplete:** show creation/administration, official reports/documents, and the end-to-end show setup → entries → human judging → results → official output flow are not complete merely because API endpoints or dormant page files exist.

## Next actions, in order

1. **Resume safely:** in OpenCode, inspect its agent manager and collect live status, blocker, and owned paths. Arendt hit the usage limit; do not infer that agent is active. Ask the currently assigned agents which build errors they are addressing before editing overlapping files.
2. **Review partial type work:** inspect `awardService.ts`, `registrationService.ts`, `showService.ts`, and `vite-env.d.ts` together with the exact diagnostics below. The restored legacy pages are present and expose API-shape mismatches; keep fixes scoped and review the effects on the active routes.
3. **Review frontend integration:** inspect Nash’s ShowDetails landmark/retry diff and Hooke’s Results page/service/route, then report acceptance gaps to the frontend supervisor. Feynman’s earlier typed show contract task touched `showService.ts`, `DashboardPage.tsx`, and `ShowDetailsPage.tsx`; reconcile its completion/status with Arendt’s partial service edits before further changes.
4. **Review registration validator correction:** verify blank optional owner fields remain accepted by both create and update schemas, then run focused safe validation/tests if available. Wegener approved the patch by inspection; runtime Joi validation remains unavailable.
5. **Review same-show schema/migration:** run Prisma schema validation if dependencies are already available; inspect migration ordering/SQL and preserve the preflight. Do not deploy or connect to production/user data.
6. **Integrate the opening effect** only after resolving the Unicorn embed and stale local asset mismatch. Chrome DevTools is unavailable because the configured Chrome executable is absent; do not report Chrome-based visual verification.
7. **Continue dependency-aware feature work:** first settle access and official schedule decisions; then contracts and show setup; then dog/entry lifecycle; then judging/awards; then result publication; then official documents/reports. Independent UI/document tasks may run in parallel only with disjoint paths and settled contracts.
8. **Capture exact verification output** for client/server typecheck/build, focused tests, browser review, accessibility, and Prisma validation. Do not claim a pass when a check was not run.

### Hard quota wind-down rule (user instruction)

When the user or interface reports about **2% quota remaining**, immediately stop starting features or agents and pause implementation. Ask/collect every active agent’s exact current status, changed files, blocker/dependency, and verification performed; update this handoff immediately with the precise incomplete point and next action so OpenCode can resume. Do not spend the remaining quota on new feature work. If the coding agent cannot see quota telemetry, the user’s report is the trigger. Never commit incomplete code merely to claim progress; preserve all working-tree content. When resuming, OpenCode must inspect its own agent manager/status because Codex/OpenCode agent tools and live state differ.

## Verification evidence and limits

- Latest direct checks for this handoff: `git status --short --branch`, `git log -13 --oneline --decorate`, source inspection of relevant pages/controllers, and `git diff --check`. The commit count/tip and current path inventory above are direct Git evidence.
- The frontend page/supervisor/backend agent outcomes in the table are agent-reported unless specifically described as source-checked. Whole-app browser review is still not established; two planned supervisor/DB review subagents could not run because the provider usage limit blocked every dispatch.
- Earlier user-reported Firefox checks at 375×812, 768×1024, and 1440×1000 used mocked data and an earlier Dashboard implementation; they do not verify current pages.

### Earlier checks from 2026-11-27 (historical; current build below supersedes)

Run from `client/` with the already-installed `node_modules`; no packages were installed.

- An earlier `npx tsc --noEmit` and `npm run build` passed after six legacy pages had been removed and `client/src/vite-env.d.ts` added. The six files (`Awards.tsx`, `Dashboard.tsx`, `Dogs.tsx`, `Registrations.tsx`, `Reports.tsx`, `Shows.tsx`) have since been restored; that earlier result is not current evidence.
- `npx astryx doctor --built dist` → **DOCTOR_EXIT:0**, `pass: 27, warn: 0, fail: 0, info: 10`, `All checks passed`.
- `git diff --check` → **DIFFCHECK_EXIT:0**.
- `npm run lint` → **LINT_EXIT:2**, fails because ESLint has no configuration file in this project (pre-existing; no `.eslintrc*`/`eslint.config.*` exists). Not a regression from these changes.
- Earlier browser evidence consists of static Firefox screenshots at three viewport sizes for `/login` and a mocked-data dashboard harness. This is limited historical evidence, not a current browser QA pass: it does not exercise the real API or most application routes. Chrome DevTools is unavailable because the configured Chrome executable is absent.

- At this update, registration source shows `.allow('')` for optional owner address/phone, and DogList has no `<main>` root or the previously flagged stone utilities. These confirm code presence only, not passing focused tests or supervisor acceptance. Prisma validation remains not run.

### Historical build failure (2026-11-27; superseded by latest reported pass)

Historical command: `npm run build` from `client/`. Exit code: **2**. The script runs `tsc && vite build`; TypeScript failed, so Vite did not run. These exact diagnostics predate the later reported successful build and are retained as history, not current failures.

```text
src/pages/Awards.tsx(15,5): error TS2353: Object literal may only specify known properties, and 'show_id' does not exist in type 'CreateAwardInput | (() => CreateAwardInput)'.
src/pages/Awards.tsx(64,19): error TS2353: Object literal may only specify known properties, and 'show_id' does not exist in type 'SetStateAction<CreateAwardInput>'.
src/pages/Awards.tsx(86,72): error TS2551: Property 'award_type' does not exist on type 'Award'. Did you mean 'awardType'?
src/pages/Awards.tsx(89,51): error TS2339: Property 'dog' does not exist on type 'Award'.
src/pages/Awards.tsx(90,82): error TS2551: Property 'exhibit_number' does not exist on type '{ id: string; exhibitNumber: string; dog: { dogName: string; }; breed: { name: string; }; }'. Did you mean 'exhibitNumber'?
src/pages/Awards.tsx(91,66): error TS2339: Property 'judged_by' does not exist on type 'Award'.
src/pages/Awards.tsx(92,64): error TS2339: Property 'show' does not exist on type 'Award'.
src/pages/Awards.tsx(103,50): error TS2551: Property 'show_id' does not exist on type 'CreateAwardInput'. Did you mean 'showId'?
src/pages/Awards.tsx(103,103): error TS2353: Object literal may only specify known properties, and 'show_id' does not exist in type 'SetStateAction<CreateAwardInput>'.
src/pages/Awards.tsx(108,61): error TS2339: Property 'exhibitNumber' does not exist on type 'CreateAwardInput'.
src/pages/Awards.tsx(108,120): error TS2353: Object literal may only specify known properties, and 'exhibitNumber' does not exist in type 'SetStateAction<CreateAwardInput>'.
src/pages/Awards.tsx(110,50): error TS2551: Property 'award_type' does not exist on type 'CreateAwardInput'. Did you mean 'awardType'?
src/pages/Awards.tsx(110,106): error TS2353: Object literal may only specify known properties, and 'award_type' does not exist in type 'SetStateAction<CreateAwardInput>'.
src/pages/Awards.tsx(124,52): error TS2339: Property 'judged_by' does not exist on type 'CreateAwardInput'.
src/pages/Awards.tsx(124,107): error TS2353: Object literal may only specify known properties, and 'judged_by' does not exist in type 'SetStateAction<CreateAwardInput>'.
src/pages/Dashboard.tsx(26,46): error TS2367: This comparison appears to be unintentional because the types 'ShowStatus' and '"Upcoming"' have no overlap.
src/pages/Dashboard.tsx(27,45): error TS2367: This comparison appears to be unintentional because the types 'ShowStatus' and '"Ongoing"' have no overlap.
src/pages/Dogs.tsx(16,10): error TS6133: 'selectedDog' is declared but its value is never read.
src/pages/Dogs.tsx(69,33): error TS2339: Property 'create' does not exist on type '{ getAll: (filters?: { showId?: string | undefined; status?: RegistrationStatus | undefined; } | undefined) => Promise<Registration[]>; ... 5 more ...; deleteRegistration: (id: string) => Promise<...>; }'.
src/pages/Registrations.tsx(21,71): error TS2322: Type 'string | undefined' is not assignable to type 'RegistrationStatus | undefined'.
  Type 'string' is not assignable to type 'RegistrationStatus | undefined'.
src/pages/Registrations.tsx(65,80): error TS2551: Property 'exhibit_number' does not exist on type 'Registration'. Did you mean 'exhibitNumber'?
src/pages/Registrations.tsx(66,73): error TS2551: Property 'dog_name' does not exist on type '{ dogName: string; breedName: string; }'. Did you mean 'dogName'?
src/pages/Registrations.tsx(67,68): error TS2339: Property 'show' does not exist on type 'Registration'.
src/pages/Registrations.tsx(68,74): error TS2551: Property 'breed_group' does not exist on type 'Registration'. Did you mean 'breedGroup'?
src/pages/Registrations.tsx(69,68): error TS2551: Property 'age_class' does not exist on type 'Registration'. Did you mean 'ageClass'?
src/pages/Registrations.tsx(70,114): error TS2367: This comparison appears to be unintentional because the types 'RegistrationStatus' and '"Approved"' have no overlap.
src/pages/Shows.tsx(38,16): error TS2345: Argument of type 'ShowResponse[]' is not assignable to parameter of type 'SetStateAction<Show[]>'.
  Type 'ShowResponse[]' is not assignable to type 'Show[]'.
    Type 'ShowResponse' is missing the following properties from type 'Show': show_name, show_date
```

`Reports.tsx` is present among the six restored legacy pages but produced no diagnostic in this build. These are type errors in legacy pages, not evidence that the pages are mounted in `App.tsx`.

### Not verified / blocked

- Server checks remain impossible here: `server/node_modules` is absent (no `prisma` or `tsc`), so `prisma validate`, `tsc` and any Joi runtime test for the controller could not be run. Nothing was installed.
- `server/prisma/migrations/20261126000200_award_same_show_integrity` was read, not deployed and not connected to any database. Its SQL preflight aborts on cross-show awards, then adds `registrations_showId_id_key` and swaps the award FK to `(showId, registrationId)`.
- No Playwright/browser tooling is installed, so no interactive E2E or accessibility audit was run; screenshots are static renders only.
- **The Unicorn export search found no `Cynora`-titled asset anywhere on disk** (searched `~/Downloads`, the whole home tree, browser download history for Brave and Firefox, and shell history). The four available exports are `home_atlas_entrance_v100.(webm|mp4)` and `home_big_screen_v110.webm` plus `home_big_screen_v110(1).webm`. Frame extraction at 0.5s/2.0s/4.0s shows every one of them still renders the words **“Dog Show”** on screen, and `HomeEntrance.tsx` still points at the older `client/src/assets/home-atlas-entrance.webm` / `home-atlas-poster.webp`. The reported but unseen “Cynora.” scene export must be re-exported from Unicorn Studio and placed on disk before any asset can be swapped; do not fabricate or overlay the title.

## Documentation index

- [Canonical feature, bug, decision, and verification backlog](WORK_TRACKER.md)
- [Product requirements](PRD.md) and [feature PRDs](prds/README.md)
- [Prisma migration procedure](PRISMA_MIGRATIONS.md)
- [Design reference](STITCH_PROMPT.md) (historical; implementation is authorized)
- [Documentation/setup index](README.md)

## Latest integration checkpoint

This checkpoint supersedes the earlier pending landmark notes below; prior entries remain as history and retain their evidence labels.

- **Results landmark:** Integration changed the Results page root from nested `<main>` to a labeled `<section>` before Hooke confirmed the updated wrapper. Hooke reports the Results page now uses a labeled section with its heading hierarchy intact. This is agent-reported completion; frontend-supervisor/source review and runtime verification remain pending.
- **Registration validation:** Wegener, backend supervisor, approved Aristotle’s optional `ownerAddress`/`ownerPhone` empty-string Joi validation patch **by inspection**. The source contains the allowance in create/update schemas. Runtime/Joi validation was unavailable, so no runtime test pass is claimed.
- **Show details:** Nash reports completing nested-landmark removal and adding a retry action in `ShowDetailsPage.tsx`. Diff review is still pending. This replaces the earlier note that Nash was currently assigned; inspect the diff before accepting it.
- **Typed show API contract (historical verification):** a prior 2026-11-27 inspection compared it with `server/src/controllers/showController.ts`; current partial service edits need review. The earlier “all callers typecheck/build passes” statement is superseded by the latest build failure below. Result records in `ShowResultsPage`/`resultService.ts` were previously compared with `resultController.ts`; that is not a current full build or browser check.
- **Still outstanding:** DogList’s Averroes cleanup is reported complete, with source evidence noted above. The same-show migration remains unvalidated by Prisma and undeployed. The opening effect is **blocked on a fresh Unicorn export** (see “Not verified / blocked” above — no Cynora-titled export exists on disk yet). Official class/award rules and access-policy decisions remain unresolved. The client `dist/` build output is now present locally but is not committed; the migration is not deployed and no database connection was made.
- **Handoff rule:** At about 2% quota remaining, wind down immediately: stop new features/agents, collect exact active-agent status/blockers, update this handoff for OpenCode, and preserve incomplete working-tree changes without a progress-only commit. OpenCode must check its own agent manager because Codex/OpenCode live agent tools differ.

### Source edits made 2026-11-27 (uncommitted)

- `client/src/pages/DogListPage.tsx`: roster search compared non-string values directly (`value.toLocaleLowerCase()`), which is a TypeError for any record where `breed`/`exhibitNumber`/`ownerName`/`dogName` is not a string; wrapped the compared value in `String(...)`. Kept the change to one expression; no behavior change for string data.
- `client/src/visual-check.tsx`: added Astryx core CSS, `@fontsource-variable` imports, and the Cynora `Theme` wrapper so the harness renders in the approved fonts/palette instead of unstyled. Harness only; not routed by `App.tsx`.
- The six legacy pages listed in the earlier typecheck note were later restored; all six are currently present and `git status` shows no deletions. Their historical type errors are listed above. Do not use destructive recovery commands on this shared tree.

## Latest tracker checkpoint (2026-11-27)

- `docs/WORK_TRACKER.md` is the canonical backlog for all ten feature PRDs, implementation gaps, known bugs, decisions, dependencies, owners, and verification work. Stable IDs and status definitions are documented there; update it as work changes.
- **Build correction:** the previous “Latest build output (current failure)” section and its TypeScript diagnostics are historical, superseded by the latest user/agent report that client `npm run build` exited 0. The successful report included stale-browser-data and >500 kB chunk warnings. This recorder did not rerun the build. Do not claim UI completion or browser QA from that build result.
- Current reported source tasks: `Shows.tsx` status form typing fix; DogList table/semantics/tokens/copy work (diff-check only); ShowDetails retry/error/metrics (diff-check only); local Dashboard/Login/AwardJudging/Tailwind token/date/font edits pending supervisor review. Results uses a labeled section with heading hierarchy per Hooke; source review remains required. Track statuses/evidence in the backlog.
- Backend reports leave access policy, validation gates, legacy class rules, and award progression unresolved. Aristotle’s optional owner address/phone empty-string patch was approved by Wegener by inspection, but runtime Joi validation remains unavailable. Same-show migration remains Prisma-unvalidated and undeployed.
- **DevTools:** args are `--executablePath=/usr/bin/brave-browser --headless=true`; Ramanujan confirms headless support. However, his app navigation and the main-session `list_pages` still return the old headful missing-X-server error. His earlier separate-context `list_pages`/`about:blank` passed; no app screenshot, responsive, console, or browser-identity check exists. `TOOL-03` is active; `TOOL-02` and `VER-04` are blocked pending MCP/session restart. Browser QA is not verified.
- **Orchestration:** TUI reports Einstein and Wegener threads running. Frontend worker thread `01a21c49-13d7-7850-b985-4e0a3b2c101f` is active on `BUG-02` palette/date review. Socrates thread `01a21c47-4572-7832-8c48-96d62fad7ac9` is idle/completed. Three backend read-only review threads (award, migration, registration) are idle; no backend code writer is confirmed. Tesla’s read-only risk findings were passed to supervisors. Commit coordinator awaits reviewed path lists. See tracker for the exact roster.
- **VER-01:** Socrates added only `client/.eslintrc.cjs`; no source fixes. Agent-reported `npm run lint` exits 1 with 47 findings (41 errors, 6 warnings); `git diff --check` and `graphify update .` passed. Einstein is reviewing; no acceptance verdict yet, so status remains `implemented-unverified`. See [WORK_TRACKER.md](WORK_TRACKER.md).
- **Browser QA:** Ramanujan reports the current MCP remains stale/headful despite `--headless=true`; QA remains blocked until MCP/session restart. The earlier separate-context `list_pages`/`about:blank` pass does not establish app screenshot, responsive, console, or browser-identity verification.
- **Documentation commit gate:** Schrodinger’s preflight found one extra final blank line in `AGENTS.md`; it had unstaged the paths and made no working-tree edits. The recorder removed only that final blank line. `git diff --check -- AGENTS.md docs/WORK_TRACKER.md docs/PROJECT_HANDOFF.md` passes; these three docs paths are ready for review/scoped staging. No commit was made.
