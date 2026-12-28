# TypeMaster platform plan

Status: **approved. Phases 0-3 and the public site (search pages, analytics, Netlify setup) are built; phases 4-10 are not.**

## 1. Where the code stands

About 1,500 lines of React in `src/`, with 12 passing unit tests. The typing engine (`utils/typingEngine.js`) is a pure state machine with no React, DOM or storage in it, so it can be shared with a server unchanged. These parts need extending:

| Finding | Effect | Approach |
|---|---|---|
| The engine joins words with single spaces, and Enter is blocked | Code and multi-line paragraphs can't be represented | Add an optional separator per word (space or newline). Default stays space, so current tests are unaffected |
| Tab restarts the test | Conflicts with indentation in code mode | Indentation is filled in automatically; Tab keeps its current meaning |
| Results hold totals only | No character, word or consistency analysis is possible from them | Record keystrokes during a test and store a compact summary with each result |
| History lives in LocalStorage (about 5 MB) | Richer results would fill it | Move history to IndexedDB with a one-time, tested migration. Settings stay in LocalStorage |
| Characters are compared one code unit at a time | Hindi, Arabic and similar scripts would be scored wrongly | Launch with Latin-script languages; add grapheme-aware comparison before other scripts |

**Existing results are kept.** They count towards WPM, accuracy, streaks and personal bests, but have no character-level detail, and the UI will say so.

## 2. Architecture

```
 Browser (React PWA, on Netlify)
   |- @typemaster/engine   typing rules, scoring, generators, analytics, XP
   |- IndexedDB            history + sync queue; the app works fully offline
   |
   |- HTTPS  /api/v1/*  ---> API (Fastify, Node) ---> PostgreSQL
   |                           |- Claude API      coach (server-side key)
   |                           |- payment provider  signed webhooks
   |                           |- email provider    verification, reset
   '- WebSocket /race   ---> same service, multiplayer only
```

### Main choices

| Area | Choice | Reason |
|---|---|---|
| Repo | npm workspaces: `apps/web`, `apps/api`, `packages/engine` | One engine for browser and server. Current files move with `git mv`; they aren't rewritten |
| API | Fastify, JavaScript, JSON Schema on every route | Same language as the app; schemas also generate the OpenAPI docs |
| Database | PostgreSQL, with Drizzle and reviewed SQL migrations | Relational, strong on date aggregation. Tests use PGlite (Postgres in-process), so no Docker is needed |
| Accounts | Better Auth: email + password, Google, email verification, reset | A maintained library is safer than hand-written auth |
| Sessions | HttpOnly, Secure, SameSite cookies | Tokens never reach page JavaScript. Netlify proxies `/api`, so cookies stay first-party |
| Multiplayer | WebSockets in the API process | One instance is enough at first; Redis is added only when a second is needed |
| Background jobs | pg-boss (jobs stored in Postgres) | Weekly reports and challenge rollover without another service |

Netlify hosts the web app but not long-lived WebSocket servers, so the API needs a host such as Render, Railway or Fly.io.

### Rules that keep it modular
- `packages/engine` imports nothing from React, auth, storage or the network. A lint rule and a test enforce this.
- Typing, local analytics and practice work signed out and offline. Accounts only add to them.
- The server recalculates score, XP and achievements. Values sent by the browser are never trusted for ranking.
- Every AI, payment and email provider sits behind a small adapter.

### Layout
```
packages/engine/src/   core/ scoring/ generators/ analytics/ progression/
apps/web/src/          features/{typing,analytics,progress,account,race,coach,billing,admin}/
                       components/ hooks/ lib/
apps/api/src/          modules/{auth,profiles,results,content,challenges,leaderboards,
                       races,coach,billing,admin}/  db/{schema,migrations}/  jobs/  lib/
docs/                  this plan, API reference (generated), migration notes
```

## 3. Database design

IDs are UUIDv7 unless noted. Timestamps are `timestamptz`. Every foreign key is indexed.

**Accounts**
- `users`: email (unique, case-insensitive), email_verified, name, role (`user` / `moderator` / `admin`), status (`active` / `suspended`), deleted_at
- `accounts`, `sessions`, `verifications`: owned by Better Auth; password hashes, Google identity, hashed session tokens
- `profiles`: user_id PK, username (unique), bio, country, visibility (`public` / `private`, **default private**), timezone, settings jsonb

**Typing**
- `test_results`: user_id, client_id, mode, amount, language, difficulty, content_id, correct, incorrect, duration_ms, wpm, raw_wpm, accuracy, consistency, local_date, completed_at, source (`verified` / `offline` / `imported`), flagged
  - unique (user_id, client_id), which makes sync safe to repeat
  - index (user_id, completed_at desc); index (user_id, local_date)
  - partial index (mode, amount, language, wpm desc) where source = 'verified' and not flagged
- `result_details`: result_id PK, char_stats jsonb, word_stats jsonb, wpm_samples smallint[]; separate so lists stay fast
- `daily_stats`: (user_id, local_date) PK, tests, time_ms, correct, incorrect, best_wpm, wpm_sum
- `char_stats`: (user_id, language, char) PK, attempts, errors, total_ms
- `word_stats`: (user_id, language, word) PK, attempts, errors, total_ms
- `personal_bests`: (user_id, mode, amount, language) PK, result_id, wpm

**Content**
- `languages`: code PK, name, script, enabled
- `word_lists`: language, difficulty, words text[], version, published
- `quotes`: language, text, author, source, licence, length_group, status
- `code_snippets`: programming_language, code, licence, difficulty, status

**Progression**
- `user_progress`: user_id PK, xp, level, current_streak, longest_streak, last_active_date
- `xp_events`: user_id, amount, reason, ref_id; unique (user_id, reason, ref_id) so XP can't be awarded twice
- `achievements`: code PK, name, description, rule jsonb, enabled
- `user_achievements`: (user_id, code) PK, earned_at
- `challenges`: kind (`daily` / `weekly`), config jsonb, content, starts_at, ends_at, status
- `challenge_entries`: (challenge_id, user_id) PK, best_result_id, score; index (challenge_id, score desc)

**Multiplayer**
- `rooms`: code (unique while open), host_id, config jsonb, status, expires_at
- `races`: room_id, content, started_at, finished_at
- `race_participants`: race_id, user_id or guest_name, wpm, accuracy, place, finished

**Coach**
- `coach_outputs`: user_id, kind (`exercise` / `weekly_report`), input_stats jsonb, output jsonb, model, input_tokens, output_tokens, cost_usd
- `goals`: user_id, metric, target, starts_on, ends_on, status
- `usage_counters`: (user_id, feature, period_start) PK, used

**Billing and administration**
- `plans`: code PK, name, price, interval, entitlements jsonb
- `subscriptions`: user_id, plan, provider, provider_ref (unique), status, current_period_end, cancel_at_period_end
- `payment_events`: provider_event_id PK, type, payload, processed_at; stops repeated webhooks being applied twice
- `app_settings`: key PK, value jsonb
- `audit_log`: actor_id, action, target, before, after, created_at; append-only

Migrations are forward-only, numbered SQL files. Each has a note in `docs/` covering its purpose, locking and how to back out.

## 4. API outline

All under `/api/v1`. Errors share one shape: `{ error: { code, message, requestId } }`.

| Module | Endpoints |
|---|---|
| Auth | `/auth/*` (register, login, logout, verify, reset, Google) |
| Me | `GET/PATCH /me`, `GET /me/export`, `DELETE /me`, `GET /me/entitlements` |
| Profiles | `GET /profiles/:username` (404 when private) |
| Results | `POST /tests` (issue a ranked test), `POST /results/sync` (batch), `GET /results?cursor=` |
| Stats | `GET /stats/summary`, `/stats/series?period=`, `/stats/characters`, `/stats/words`, `/stats/calendar` |
| Content | `GET /languages`, `/word-lists/:lang/:level`, `/quotes`, `/snippets` |
| Progress | `GET /progress`, `/achievements` |
| Challenges | `GET /challenges/current`, `GET /challenges/:id/leaderboard`, `POST /challenges/:id/entries` |
| Leaderboards | `GET /leaderboards?mode=&amount=&language=&period=` |
| Rooms | `POST /rooms`, `GET /rooms/:code`, `POST /rooms/:code/ticket` |
| Coach | `POST /coach/exercises`, `GET /coach/reports`, `GET/PUT /coach/goals` |
| Billing | `GET /plans`, `POST /billing/checkout`, `POST /billing/portal`, `POST /billing/webhooks/:provider` |
| Admin | `/admin/{dashboard,users,content,languages,challenges,leaderboards,reports,subscriptions,settings,audit}` |

**Race socket.** The client gets a single-use, 30-second ticket over HTTPS and connects with it.
Client to server: `ready`, `progress`, `finish`, `leave`. Server to client: `state`, `countdown`, `start`, `progress` (4 times a second), `result`, `error`. A dropped player has 15 seconds to rejoin.

## 5. Module design

**Test modes.** A generator returns `{ words, separators, meta }`, and the engine doesn't know which mode it came from. Easy uses short common words, Medium is today's list, Hard uses long and rarer words, and Expert is Hard with punctuation and numbers always on. Custom text stays on the device unless saved to an account. Quotes must be public domain or licensed, with the source recorded.

**Analytics.** Net WPM is the current WPM formula, unchanged. Consistency = 100 x (1 - standard deviation / mean) of raw WPM per second, limited to 0-100. A word or character counts as weak only after enough attempts, so one slip isn't reported as a pattern. No sample figures are ever shown; empty states say what data is missing.

**Progression.** XP = (correct characters / 5) x accuracy squared x difficulty factor, with a daily cap. Reaching level n takes 100 x n^1.5 XP. A streak day needs one completed test of at least 15 seconds, in the user's own timezone. Themes unlock by level; light and dark are always free.

**Ranked results.** The server issues the text and a token, receives the keystroke timings, and recalculates the score. It rejects impossible timings and flags suspicious ones for review. Because typing happens in the browser, this deters cheating but can't fully prevent it. Offline and imported results never enter global rankings.

**Coach.** Ordinary code finds the weak characters and words. Claude only turns those figures into practice text and written advice, in a fixed JSON format that is validated before use. Weekly reports run as half-price batch jobs. Custom text, email and names are never sent. If the AI is unavailable, practice is generated from word lists and labelled as such.

**Demo data.** A seed command creates marked demo accounts, refuses to run in production, and shows a "Demo data" banner.

## 6. Free and Pro (proposed)

| | Free | Pro |
|---|---|---|
| All test modes, offline use, local analytics | Yes | Yes |
| Accounts, sync, challenges, leaderboards | Yes | Yes |
| Room size | 5 | 20 |
| AI practice | 3 a week | 10 a day |
| AI weekly report | - | Yes |

Nothing that works today moves behind payment. The server checks limits on every request; the UI only reflects them. Subscription state changes only through verified provider webhooks, never from a browser redirect.

## 7. Security and quality

- Schema validation, rate limits per IP and account, strict CORS, CSRF protection, security headers and CSP
- Ownership checks in every query; admin routes need the role, a recent sign-in, and write to the audit log
- Secrets only in host environment variables; a build check fails if one appears in the web bundle
- Account export and deletion, and private profiles by default
- WCAG 2.2 AA target: keyboard use, contrast, reduced motion, automated axe checks on each page
- Budgets: typing page under 120 KB of gzipped JavaScript (83 KB today); feature areas load on demand; API p95 under 200 ms excluding AI
- Tests: engine units, API integration against real Postgres SQL, Playwright for key journeys, socket and load tests for races
- CI runs lint, tests and build on every push. Structured logs, error tracking, database backups with a tested restore

## 8. Roadmap

Each phase is usable on its own, keeps all earlier tests passing, and stops for your review.

| # | Phase | Size | Needs from you | Done when |
|---|---|---|---|---|
| 0 | Foundations: workspaces, shared engine, keystroke capture, IndexedDB migration, CI | M | - | App behaves as today; old history migrates intact |
| 1 | Test modes: quotes, code, custom text, languages, difficulty | M | Language list | Each mode is typed start to finish in browser tests |
| 2 | Analytics: charts, characters, words, consistency, calendar | M | - | Figures match hand-calculated fixtures |
| 3 | Progression and offline: XP, levels, badges, themes, streaks, PWA | M | - | Installs, and a full test works with the network off |
| 4 | Backend: accounts, Google, profiles, sync | L | API + database host, Google OAuth, email provider | Two devices sync with no lost or repeated results |
| 5 | Challenges and leaderboards | M | - | Forged and repeated submissions are rejected in tests |
| 6 | Multiplayer | L | - | Races survive disconnects; load test at 200 players |
| 7 | AI coach | M | Claude API key | Limits hold under parallel requests; no key in the bundle |
| 8 | Billing | M | Payment provider account | Full test-mode cycle: subscribe, renew, fail, cancel |
| 9 | Admin panel | L | - | Role tests on every route; all changes audited |
| 10 | Launch hardening | M | Domain, legal pages | Security review, load test, restore drill |

Phases 0-3 need no accounts, keys or running costs. Admin comes late because it manages what earlier phases create; until then, content is changed through reviewed files.

## 9. Risks

- **Scope.** This is a product, not a feature. Phases 0-3 already make a better app, so it's sensible to launch and learn before phases 6-9.
- **AI cost.** Capped by plan limits plus a global monthly budget that switches the coach to its non-AI fallback.
- **Content rights.** Quotes and code need clear licences before commercial use.
- **Legal.** Privacy policy, terms, refund rules and children's data rules need a qualified person, not this plan.

## 10. Decisions needed

1. **Languages for phase 1.** Proposed: English, Spanish, French, German. Hindi or others need the grapheme work first.
2. **AI model** (before phase 7). List prices, assuming 1,500 tokens in and 1,500 out per exercise:
   - Claude Opus 5.6: $4 / $20 per million tokens, about $0.036 an exercise. Best quality; requires 30-day data retention at Anthropic.
   - Claude Haiku 5.5: $0.10 / $0.50, about $0.0009 an exercise. Probably enough for this narrow task; to be checked by comparing outputs side by side.
3. **Payment provider** (before phase 8). Depends on your country and where customers are; Stripe and Razorpay are the likely candidates.
4. **API host** (before phase 4). Render, Railway or Fly.io, with managed Postgres.
