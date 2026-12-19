# Security

How Logged defends against four risks from the OWASP Top 10 (2025).
The answers are written in my own words. The "Facts" lists say where each
defence lives in the code.

## A01 Broken access control

> How does Logged stop one person from seeing or changing another person's
> diary?

My answer: Logged requires users to sign in and verifies their active session before allowing access to any diary page or protected API function. It also filters every database query by the signed-in user's ID, ensuring another person's entries appear as "not found" and cannot be viewed, edited, or deleted.

Facts:
- Every protected API function starts with `requireUser()`
  (`netlify/lib/auth.ts`); without a valid session it answers 401.
- Every database query is filtered by the signed-in user's id
  (`netlify/lib/entriesRepo.ts`), so another person's entry is "not found".
- Diary pages need sign-in (`src/components/RequireAuth.tsx`).
- A test proves user B cannot read, change or delete user A's entries
  (`netlify/tests/auth.test.ts`).

## A02 Security misconfiguration

> Which settings keep the app safe?

My answer: Logged keeps secret keys out of the code by storing them safely in separate environments, each with its own database. It also uses strict security settings to enforce HTTPS, block camera and location access, and keep error messages and logs free of private details.

Facts:
- Secrets (database, session, Turnstile) live only in GitHub environment
  secrets, Netlify and a local `.env` that git ignores; never in the code.
- Security headers in `netlify.toml` (no framing, no content sniffing,
  HTTPS only, camera/microphone/location off).
- Each environment (development, staging, production) has its own
  database and its own session secret.
- Error messages are short and never show details; logs never contain
  diary content.

## A05 Injection

> How does Logged stop harmful input from reaching the database?

My answer: Logged checks all incoming data to make sure it strictly matches expected rules, like valid dates, specific categories, and short notes. It also uses safe, parameterized database queries instead of raw text commands, while displaying notes as plain text so any harmful code or scripts can never run.

Facts:
- Every API input is checked with Zod (`src/lib/entrySchema.ts`): only the
  7 categories, ratings 1-5, real dates, notes up to 280 characters, and no
  extra fields.
- All queries go through Drizzle with parameters; no SQL is built from
  strings.
- React shows notes as plain text, so typed HTML or scripts never run.

## A07 Authentication failures

> How do people sign in safely, and how are bots stopped?

My answer: People sign in with Google, so there are no passwords to steal, and a secure cookie keeps them logged in for 7 days while blocking outside requests. To stop bots, the server checks Turnstile first and caps sign-in tries at 10 per minute.

Facts:
- Sign in with Google: the server checks Google's ID token
  (`google-auth-library`); there are no passwords to steal.
- Cloudflare Turnstile is checked on the server first, so bots are stopped
  before sign-in.
- The session cookie is signed (`jose`), HttpOnly, Secure, SameSite=Lax and
  lasts 7 days. Changes from other websites are refused (Origin check).
- Netlify rate limits sign-in attempts (10 a minute).
