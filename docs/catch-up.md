# Catch-up checklist (Weeks 1 to 4)

To continue in a new conversation, paste: "Read docs/catch-up.md and continue."

## About me and my app

- App name: Logged: an ALS symptom diary
- Idea: helps adults with ALS (or their caregivers) keep a clear record of
  symptoms to bring to doctor visits every few months. Never diagnoses.
- GitHub username: SamhitaChintalapati
- Computer: Mac

## Links

- Repository: https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary
- Pull requests:
  - #1 Landing page (merged into dev): https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary/pull/1
  - #7 AI team agents (merged into dev): https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary/pull/7
- Issues: #2 Quick log entry, #3 Diary list with category filter,
  #4 Edit or delete an entry, #5 Printable summary for visits,
  #6 Easy to use design
- Netlify project: (not yet)
- Dev address: (not yet)
- Test address: (not yet)
- Production address: (not yet)

## Week 1: Setup and my idea

- [x] 1. Git and Node.js installed (Git 2.50.1, Node 26.12.1)
- [x] 2. Product brief written (docs/brief.md)

## Week 2: Git, GitHub and my project

- [x] 3. Git set up with my name and GitHub noreply email
      (347430731+SamhitaChintalapati@users.noreply.github.com; commits
      before this step still show the old email)
- [x] 4. Repository created on GitHub (public, README, Node .gitignore) and cloned
- [x] 5. App scaffolded (React, Vite, TypeScript strict, Tailwind, React Router,
      ESLint, Prettier, Vitest + Testing Library); all checks pass
- [x] 6. App starts locally at http://localhost:5173
- [x] 7. CLAUDE.md created
- [x] 8. .claude/settings.json, docs/brief.md, PR template, .gitignore
      (.netlify added to .gitignore on feature/ai-team)
- [x] 9. Setup commit on main and pushed
- [x] 10. Branches dev and test created and pushed
- [x] 11. Landing page on feature/landing-page, PR #1 merged into dev
      (buddy review comment by Claude), dev pulled
- [x] 12. One issue per main feature (#2 to #6)

## Week 3: Specs, my AI team and my screens

- [x] 13. Four agents in .claude/agents on feature/ai-team, PR #7 merged into dev
- [x] 14. User stories and acceptance criteria in each issue (#2 to #6,
      posted as comments, written with the product-manager agent)
- [ ] 15. One feature branch and PR per main screen
- [ ] 16. About page

## Week 4: Put my app on the internet

- [ ] 17. Netlify project created by manual deploy; Project ID and token ready
- [ ] 18. GitHub secrets, environments and variables set
- [ ] 19. Pipeline on feature/pipeline, green "quality" check, dev address and /api/health work
- [ ] 20. Released dev -> test -> main; all three addresses checked
- [ ] 21. Ruleset "protect-main-test-dev" created and tested
- [ ] 22. README badge and "How we ship" section

## Notes

- 5-part prompt template for step 15 (found while looking for the Week 3 file):
  GOAL: What should exist when you are done?
  CONTEXT: Which files, which feature, which user? Link the issue.
  CONSTRAINTS: Rules: stack, no new packages, accessibility, no medical advice.
  DONE WHEN: Acceptance criteria someone could test.
  VERIFY: Which tests to write and which commands to run.
- Step 13 done: qa-tester came from the course; the other three agents were
  written by Claude in the same style and checked. PR #7 merged with a buddy
  review comment.
- Step 14 done. Decision: follow docs/brief.md, so entries live only in
  browser local storage on one device, with no sign-in and no database.
  The criteria were written for that. CLAUDE.md's Stack section still lists
  Neon, Google sign-in and Stripe, so it should be brought in line with the brief.
- #5 decision: a category with no entries in 90 days is left out of the summary.
- #2 decision: notes can be up to 280 characters.
- 2026-12-12: started the Weeks 1-6 catch-up plan, in phases. The
  checklist and decisions are in docs/setup-status.md. Phases 0, 1, 2
  and 3a are done (PR #8 foundations; feature/ai-team-v2 replaced the
  agents with the course versions).
- NEXT: Phase 3c (step 15). Build one page per feature on its own
  feature branch with tests, using mock data in src/mocks/ and local
  storage: #2 Quick log first, then #3, #4, #5, then the About page (3d).
  STOP after each page so I can look at it, and ask "OK to merge?"
  before merging each pull request.
- This file has small changes on dev that are not committed yet. Commit them
  on the next feature branch (never directly on dev).

- The repository name is not all lowercase (Logged-ASL-syptoms-diary).
  We are keeping it, because renaming changes every link.
- docs/catch-up.md and the `.netlify` line will be committed on a feature
  branch with a pull request into dev (never directly on dev).
