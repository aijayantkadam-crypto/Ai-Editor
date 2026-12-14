---
name: api-route-scaffolding
description: Use when creating or modifying backend API route handlers, Next.js server actions, or RPC endpoints in app/ - covers auth/session checks, Zod request and response schemas, typed status codes, service-layer delegation, and tests. Trigger on "add an endpoint", "new API route", "server action", "RPC handler", "fix this route".
---

# API Route Scaffolding

Build or change one endpoint end to end.

## Steps
1. Confirm access level: match the route's auth/session check and authorization (resource owner or role) to its intended access level; return `401` before parsing when unauthenticated, `403` when forbidden.
2. Define contracts: one Zod schema per boundary (request body, query, params, headers) plus a response schema; return typed status codes and structured error payloads (`{ error, fields? }`), never raw exception text.
3. Scaffold from `examples/route-handler.ts`: copy it to the target `app/<segment>/route.ts` and replace the placeholder helpers with the project's `lib/` modules. The handler stays thin: parse -> authorize -> call service -> map response; business logic and database access live in services.
4. Test: add or update unit/integration tests covering the happy path, validation errors (400/422), and auth/permission failures (401/403), plus at least one domain-error case.
5. Verify: run the typecheck command in `AGENTS.md` and the new test file; run the full suite if a service module changed.

## Verification checks
- [ ] Unauthenticated request returns `401` before any DB access; forbidden returns `403`.
- [ ] Invalid input returns `400`/`422` with field-level errors; no casts (`as`) on external data.
- [ ] Handler contains no inline SQL and no business logic beyond mapping.
- [ ] Tests cover happy path, 400/422, and 401/403, and pass with a clean typecheck.

## References
- `examples/route-handler.ts`: canonical starter for every new route (auth guard, Zod input and output validation, service delegation, structured status/error responses). Copy it first, then adapt.
- Always-on constraints: `AGENTS.md` (guardrails) and `.agents/rules/typescript-strict.md` (strict TS, boundary parsing).
