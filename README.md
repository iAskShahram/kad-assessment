# Job Monitoring Service

A small full-stack app for submitting asset operations and watching them move
through a `PENDING -> RUNNING -> COMPLETED | FAILED` lifecycle in real time. I
built it with Express and Socket.IO on the backend and Next.js on the frontend,
keeping everything in-memory as the spec allows.

## How to run

Everything is wired through the `Makefile` and `docker-compose.yml`.

```bash
make setup   # docker compose build
make run     # docker compose up -d  (backend :8000, frontend :3000)
make test    # cd harness && npm install && npx playwright test
make stop    # docker compose down
```

After `make run`, give the stack a few seconds and sanity-check it:

```bash
curl http://localhost:8000/health        # {"status":"ok"}
open http://localhost:3000                # login screen
```

API tokens for the three seed users live in `data/seed.json`. Paste one into the
login screen to authenticate. The Playwright harness reads the same file, so no
manual setup is needed before `make test`.

Backend env vars (with defaults) are read in `src/server/src/config.ts` and set in
`docker-compose.yml`: `PORT`, `SEED_PATH`, `CORS_ORIGIN`,
`TRANSITION_TO_RUNNING_SECONDS`, `TRANSITION_TO_TERMINAL_SECONDS`. The frontend
reads `NEXT_PUBLIC_BACKEND_URL` at build time (defaults to `http://localhost:8000`).

## Architecture

**Backend** (`src/server/src/`) is layered, one responsibility per module:

- `routes/` maps HTTP paths to controllers.
- `controllers/` handle request/response shape; job logic lives in `job-controller.ts`.
- `schemas/job.schema.ts` holds the zod schemas and shared types (the single
  source of truth for what a `Job` is).
- `db/job-store.ts` is the in-memory store: a `Map` keyed by job id, scoped per
  user, with newest-first ordering and a terminal-state guard.
- `jobs/state-machine.ts` schedules the timer-driven transitions.
- `realtime/socket.ts` owns the Socket.IO server, handshake auth, and per-user
  rooms.
- `middlewares/` covers bearer auth, centralised error handling, and request
  logging.

**Frontend** (`src/`) keeps server communication out of the components:

- `app/` holds the routes (`/login`, `/`) and layout.
- `dal/` is the data access layer: `utils.ts` (fetch wrapper + token), `jobs.ts`
  (REST calls), `socket.ts` (Socket.IO client). Components never call `fetch`
  directly.
- `hooks/use-jobs.ts` combines the initial REST fetch with live `job_update`
  events into a single job list.
- `contexts/auth-token-context.tsx` holds the token and keeps it in sync with
  `localStorage`.
- `components/jobs/` is the UI (form, list, row); `components/ui/` is shadcn.
- `lib/job-validation.ts` mirrors the backend rules for instant client-side
  feedback before submit.

## State-machine implementation

I schedule the transitions in `jobs/state-machine.ts` with two nested
`setTimeout`s. On submit a job starts `PENDING`, after
`TRANSITION_TO_RUNNING_SECONDS` it moves to `RUNNING`, and after a further
`TRANSITION_TO_TERMINAL_SECONDS` it lands in a terminal state. Jobs whose
`asset_id` is `asset-fault` go to `FAILED` with an `error_message`, everything
else goes to `COMPLETED` with `error_message: null`. Each step emits a
`job_update` event to the owning user's room.

Terminal states are final. `job-store.applyTransition` refuses to touch a job
that is already `COMPLETED` or `FAILED`, so a late timer can never bring a
finished job back to life.

On restart, neither the store nor the timers survive, since the store is an
in-memory `Map` and the timers live in the Node process. Jobs that were
`PENDING` or `RUNNING` when the process stopped are simply lost rather than left
dangling. Persistence is out of scope per the spec, and the harness uses
far-future submission times that do not depend on any prior state.

## Authentication strategy

There is no password flow, the seed API token is the credential. On the client I
keep that token in `localStorage` under `auth_token` and expose it through
`AuthTokenProvider`, so it survives reloads and stays in sync across tabs via the
`storage` event.

For HTTP, every call from the DAL sends `Authorization: Bearer <token>`
(`dal/utils.ts`). The `auth` middleware looks the token up in the seed map,
attaches `req.user`, and returns `401` when it is missing or invalid. For
Socket.IO I pass the same token on the handshake as `query.token`
(`dal/socket.ts`); an `io.use` guard resolves it to a user id, joins the socket
to a `user:<id>` room, and rejects anything it cannot authenticate.

Scoping falls out of that. The store filters by user id, so cross-user reads
return `404` and `job_update` events only reach the owner's room. A user never
sees another user's jobs, over HTTP or the socket.

## Trade-offs

What I cut for the time budget was mostly durability. The store is an in-memory
`Map` rather than a real database, which the spec allows and which was the
fastest path to a correct state machine. I kept it behind a `JobStore` interface,
so swapping in a real database later is a contained change. The transition timers
live in the Node process for the same reason, simple and well within the harness
budget, where in production I would move them to a durable queue or scheduler so
work survives a restart.

I also let the client validation mirror the server's rules in
`lib/job-validation.ts`. That is a bit of duplication, but it buys instant
feedback on the form while the backend stays the source of truth, and the form
holds onto the user's input when the server rejects a submission.

If I kept going, the next things I would build are persistence behind the store
interface, a reconnect-and-backfill path so the UI recovers any events it missed
while disconnected, and pagination once a user's job list grows.

## AI usage

I did use Claude Code (Opus 4.7 & Sonnet 4.6) as my coding assistant for this
assessment.

My approach was as following:

- **Writing spec:** Before writing any code, I read the provided documentation
  thoroughly and drafted a markdown document listing the features, scope,
  architecture and patterns I want the service to follow.
- **Context map:** I wrote out the relationships between components and their use
  cases inside the service so the model wasn't guessing at intent. I also added
  the provided documentation as context for more.
- **Constraints:** I listed explicit Dos and Don'ts tied to the model's
  deviation.
- **Model-specific guardrails:** Having worked with Claude models for a while, I
  know the failure modes they fall into. I documented those as anti-patterns up
  front so the model would steer clear.
- **Examples:** I included both happy-path flows and edge cases I wanted handled.
- **Skills/Plugins/MCPs:** I added in the relevant Skills for best practices
  around the stack, plugins i.e superpowers and MCPs like context7.

From there, I used Opus to generate an implementation plan (using the superpowers
plugin, Context7 MCP, and a few custom skills). The first pass had gaps, I
iterated with it until the plan was sound and pointed in the right direction.

The upfront work took an hour, but the payoff was significant. With Opus 4.7 +
Sonnet 4.6 what I shipped in 3 hours would normally have taken me more. The
output was nearly the same that I have written myself.

Because I've been using LLMs as coding assistants for a long time, I've built up
a sense of each model's quirks, and have written my own skills to guide LLMs
toward the right patterns.

My honest take: Claude Code is excellent at accelerating implementation, but the
semantic decisions, what the product should actually do, how should this be
architected, what tradeoffs matter, still belong to the engineer. That judgment
is what the tool accelerates, not replaces.

## Harness output

`npx playwright test` (Or `make test`) against the running stack, including 3 additional tests:

```
Running 22 tests using 1 worker

  ✓   1 [chromium] › verify.spec.ts:152:7 › 1. backend /health responds 200 (18ms)
  ✓   2 [chromium] › verify.spec.ts:156:7 › 2. /login with empty token shows login-error and stays on /login (391ms)
  ✓   3 [chromium] › verify.spec.ts:163:7 › 3. /login with valid token routes to / and shows job-list (214ms)
  ✓   4 [chromium] › verify.spec.ts:169:7 › 4. submit a valid job → row appears in job-list (250ms)
  ✓   5 [chromium] › verify.spec.ts:181:7 › 5. submitted job transitions to COMPLETED via live updates (no reload) (2.3s)
  ✓   6 [chromium] › verify.spec.ts:195:7 › 6. asset-fault submission transitions to FAILED via live updates (2.3s)
  ✓   7 [chromium] › verify.spec.ts:209:7 › 7. FAILED job row shows non-empty job-error element (2.3s)
  ✓   8 [chromium] › verify.spec.ts:227:7 › 8. unknown asset_id → server validation error shown in create-job-error (261ms)
  ✓   9 [chromium] › verify.spec.ts:240:7 › 9. start_time in the past → server validation error shown (225ms)
  ✓  10 [chromium] › verify.spec.ts:256:7 › 10. duration < 15 min → server validation error shown (237ms)
  ✓  11 [chromium] › verify.spec.ts:269:7 › 11. malformed timestamp → server validation error shown (236ms)
  ✓  12 [chromium] › verify.spec.ts:281:7 › 12. logout clears stored token and routes back to /login (248ms)
  ✓  13 [chromium] › verify.spec.ts:289:7 › 13. token persists across page reload (234ms)
  ✓  14 [chromium] › verify.spec.ts:296:7 › 14. Bob's job list does not include Alice's jobs (HTTP scoping) (412ms)
  ✓  15 [chromium] › verify.spec.ts:323:7 › 15. Bob's UI does not receive Alice's Socket.IO updates (2.5s)
  ✓  16 [chromium] › verify.spec.ts:353:7 › 16. newest-first ordering: most recent submission appears at the top (262ms)
  ✓  17 [chromium] › verify.spec.ts:371:7 › 17. backend rejects /api/jobs without bearer (401) (7ms)
  ✓  18 [chromium] › verify.spec.ts:376:7 › 18. backend rejects /api/jobs with invalid bearer (401) (3ms)
  ✓  19 [chromium] › verify.spec.ts:383:7 › 19. backend returns 200 and an array on /api/jobs with valid bearer (6ms)
  ✓  20 [chromium] › verify.spec.ts:392:7 › 20. job lifecycle observed as PENDING then RUNNING then COMPLETED via live updates (2.3s)
  ✓  21 [chromium] › verify.spec.ts:414:7 › 21. socket handshake accepts a valid token and rejects missing/invalid tokens (16ms)
  ✓  22 [chromium] › verify.spec.ts:427:7 › 22. user A cannot read user B's job (404) (9ms)

  22 passed (15.4s)
```
