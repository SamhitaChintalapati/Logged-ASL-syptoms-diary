# Setup status (Weeks 1 to 6)

- App name: Logged: an ALS symptom diary
- Repository: https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary
- Netlify project: dynamic-tartufo-1827ef (rename optional; if renamed, update APP_URL in the 3 GitHub environments and the README)
- Production address: https://dynamic-tartufo-1827ef.netlify.app
- Test address: https://test--dynamic-tartufo-1827ef.netlify.app
- Dev address: https://dev--dynamic-tartufo-1827ef.netlify.app

Status key: OK, FIXED, PARTIAL, MISSING, WAITING FOR ME, NOT DONE, ASK
(ASK = my work and the course instructions disagree, so I need to decide).

## Decisions

- Storage (option c): build the screens with browser local storage first
  (as in docs/brief.md), then switch to a Neon database and Google login
  in Weeks 5 and 6. The brief will be updated then.
- Agent files: replace mine with the exact section D versions.
- About page: when the database or analytics arrive (Weeks 5-6), update
  "Where the data comes from" on /about (it says nothing is sent to a server).

## Phases

- Phase 0 report card: done 2026-12-12.
- Phase 1 bring work into dev: done 2026-12-12. Nothing to merge: main,
  feature/ai-team and feature/landing-page are already in dev.
- Phase 2 foundations: done 2026-12-12 (PR #8).
- Phase 3a agent files: done 2026-12-12 on feature/ai-team-v2.
- Phase 3c page 1, Quick log (/app/log, Issue #2): built on feature/quick-log.
- Phase 3c page 1 merged into dev (PR #10).
- Phase 3c page 2, Diary list with filter (/app, Issue #3): merged (PR #11).
- Phase 3c page 3, Edit and delete (Issue #4): merged (PR #12).
- Phase 3c page 4, Visit summary (/app/summary, Issue #5) and main navigation: merged (PR #13). Demo summary prints on one page (checked with Chrome print to PDF).
- Phase 3d About page (/about): merged (PR #14). Phase 3 done.
- Phase 4a code part (ci-cd.yml, netlify.toml, /api/health, netlify-cli, @netlify/functions, db:migrate placeholder): built on feature/pipeline.
- Phase 4b (2026-12-18): Netlify project created by drag and drop (E1). Claude created the 3 GitHub environments, APP_ENV/APP_URL variables, 5 placeholder secrets each, production limited to main, and the ruleset (E3 and E4 via gh).
- NEXT: you add NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID (E2, E3), make the Netlify project public, then merge PR #15.

Last checked: 2026-12-12. All work is on dev;
main and test only have the first setup commit. lint, typecheck, test
(90 tests) and build all pass on feature/pipeline.

## Week 1

| Item | Status | What we will do |
| --- | --- | --- |
| C1.1 docs/brief.md with all 8 sections | OK | Nothing |

## Week 2

| Item | Status | What we will do |
| --- | --- | --- |
| C2.1 Branches main, test, dev on GitHub; work through PRs | OK | Nothing (PRs #1 and #7 merged into dev) |
| C2.2 Scaffold and npm scripts; all four checks pass | OK | Nothing |
| C2.3 CLAUDE.md | FIXED | Product line, rule 3 and exact rule 8 updated; Stack notes local storage for now |
| C2.4 .claude/settings.json denies .env, .env.*, *.pem | OK | Nothing |
| C2.5 .gitignore entries | OK | Nothing |
| C2.6 PR template | FIXED | Removed stray handbook text |
| C2.7 README.md | FIXED | Real README with CI-CD badge and live links |
| C2.8 Landing page | OK | Nothing (disclaimer is in the banner on every page) |
| C2.9 One Issue per main feature | OK | Nothing (#2 to #6) |

## Week 3

| Item | Status | What we will do |
| --- | --- | --- |
| C3.1 Four agent files exactly as in section D | FIXED | Replaced with section D versions (feature/ai-team-v2) |
| C3.2 User stories and acceptance criteria in each Issue | OK | Nothing (comments on #2 to #6) |
| C3.3 A page for every main feature, tested, accessible, phone size | FIXED | Quick log (/app/log), diary list with filter (/app), edit/delete (/app/entries/<id>/edit), visit summary (/app/summary), main navigation. Full accessibility pass and Lighthouse score are Issue #6 |
| C3.4 Mock data in src/mocks/ | FIXED | src/mocks/demoEntries.ts: 20 made-up entries for "Sam, 58", loaded the first time the app opens |
| C3.5 About page | FIXED | /about: what the app is, learning project, disclaimer, where the data comes from; linked in the main navigation |

## Week 4

| Item | Status | What we will do |
| --- | --- | --- |
| C4.1 ci-cd.yml and netlify.toml | FIXED | Added exactly as in section D (feature/pipeline) |
| C4.2 Netlify secrets, 3 environments, variables and secrets | WAITING FOR ME | Environments, variables, placeholder secrets and production-only-from-main: done. Still needed: repository secrets NETLIFY_AUTH_TOKEN and NETLIFY_SITE_ID |
| C4.3 netlify/functions/health.ts | FIXED | GET /api/health returns { status: "ok", env: APP_ENV or "local" }, with tests |
| C4.4 Quality check on PRs; dev/test/prod addresses; /api/health | MISSING | After C4.1 to C4.3 |
| C4.5 Ruleset protect-main-test-dev | FIXED | Active on main, test, dev: no deletion, no force push, PR required (0 approvals), quality check required |

## Week 5

| Item | Status | What we will do |
| --- | --- | --- |
| C5.1 docs/data-model.md | NOT DONE | Week 5 (decided: option c) |
| C5.2 Neon branches and DATABASE_URL | NOT DONE | Week 5/6 (option c) |
| C5.3 Drizzle, schema, migrations, netlify dev | NOT DONE | Week 5/6 (option c) |
| C5.4 /api/<resource> functions with Zod and user filtering | NOT DONE | Week 5/6 (option c) |
| C5.5 .env.example with names only | FIXED | Added (names only; APP_ENV=local and APP_URL=localhost are not secrets) |

## Week 6

| Item | Status | What we will do |
| --- | --- | --- |
| C6.1 npm script make-secret | FIXED | Added (not run) |
| C6.2 Google sign-in and Turnstile on a login page | NOT DONE | Week 6 (option c) |
| C6.3 POST /api/auth/google | NOT DONE | Week 5/6 (option c) |
| C6.4 Session cookie, /api/auth/me, /api/auth/logout | NOT DONE | Week 5/6 (option c) |
| C6.5 requireUser() on protected functions | NOT DONE | Week 5/6 (option c) |
| C6.6 requireUser and two-user tests | NOT DONE | Week 5/6 (option c) |
| C6.7 docs/security.md (A01, A02, A05, A07) | MISSING | Write it with you, in your words |
