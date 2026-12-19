# Logged: an ALS symptom diary

[![CI-CD](https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/SamhitaChintalapati/Logged-ASL-syptoms-diary/actions/workflows/ci-cd.yml)

A simple web app that helps adults with ALS, or their caregivers, keep a
clear record of symptoms to bring to their doctor visits every few months.

> **For education only. Not medical advice.** In an emergency, call your
> local emergency number. Logged never diagnoses, interprets symptoms or
> predicts how the disease will progress.

## Live links

- Production: https://dynamic-tartufo-1827ef.netlify.app (after the first release)
- Test: https://test--dynamic-tartufo-1827ef.netlify.app (after the first release)
- Dev: https://dev--dynamic-tartufo-1827ef.netlify.app

## Features

- **Sign in with Google:** each person keeps their own diary; nobody else
  can see it. A Cloudflare Turnstile check stops bots.
- **Quick log entry:** pick a date, tap one category (speech, swallowing,
  breathing, hands and arms, legs and walking, tiredness, other), rate how
  hard it was today from 1 to 5 ("your own rating, not a clinical score")
  and add an optional short note.
- **Diary list:** all entries from newest to oldest, with a category filter.
- **Edit or delete:** change any entry, with an "Are you sure?" check before
  deleting.
- **Visit summary:** a printable page with the last 90 days, grouped by
  category, showing only what was logged.
- **Easy to use:** large text, large buttons, simple navigation and full
  keyboard support.

## Data sources

All data is made up. An empty diary can load 20 sample entries for a made-up
user, "Sam, 58". Entries are kept in a test database (Neon). For each
person, the app stores only their Google account id, first name and the
entries they type: never real patient data, dates of birth, contact
details, locations or diagnoses.

## Tech stack

- React, Vite, TypeScript (strict), Tailwind CSS, React Router
- ESLint, Prettier, Vitest and React Testing Library
- Netlify Functions (`/api/*`), Neon Postgres with Drizzle ORM, Zod
  validation
- Sign in with Google (ID token checked on the server), Cloudflare
  Turnstile, a signed HttpOnly session cookie (jose)
- GitHub Actions: checks on every pull request, deploy to Netlify

## How to run it locally

1. Open the project folder in VS Code.
2. Copy `.env.example` to `.env` and fill in your own values (never commit
   `.env`).
3. In the Explorer side bar, open **NPM SCRIPTS** and click **dev**
   (`netlify dev`).
4. Open http://localhost:8888.

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`.

## How we ship

1. Every change starts on a `feature/<name>` branch made from `dev`.
2. A pull request goes into `dev`. Lint, typecheck, tests and build must
   pass on every pull request.
3. `dev` is released to `test` (staging), then `test` to `main`
   (production).

Nobody pushes directly to `main`, `test` or `dev`.

## Security and privacy

- No real health data: everything is made up demo data.
- No secrets in the code. `.env` files are never committed.
- Every API request checks who is signed in, and every database query is
  filtered by that person's id, so nobody can read or change someone
  else's entries. Every input is checked with Zod.
- The session cookie is signed, HttpOnly, Secure and SameSite=Lax. Changes
  from other websites are refused.
- Secrets live only in GitHub and Netlify settings and in a local `.env`.
- Analytics, when added, will never include health data.
- See `docs/security.md` for more.

## Credits

Made by Samhita in the METY Foundation course.
