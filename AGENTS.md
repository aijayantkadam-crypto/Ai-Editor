# AGENTS.md

## Project
- Stack: TypeScript full-stack web app (Next.js App Router, React, Tailwind CSS, Zod, Drizzle or Prisma).
- Layout: `app/` routes, pages, server actions; `components/` UI; `lib/` services; `db/` ORM schema and migrations; `tests/` unit and integration tests.
- `codexpro/` is the application project directory (currently empty); update this file when the real stack differs.

## Commands
Use scripts from `package.json`; never invent flags. Rename to match the real project.
- Dev: `npm run dev`
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Tests: `npm run test` / `npm run test:integration`
- DB: `npm run db:generate` / `npm run db:migrate`

## Workspace guardrails (always-on)
1. Never hardcode secrets, keys, or tokens; read them from env vars and redact them in logs and errors.
2. Database access only via the ORM or parameterized queries; never build SQL by string concatenation.
3. Run typecheck, lint, and the relevant tests before marking any task done.

TypeScript-specific constraints (strict mode, boundary parsing, casts, promises) live in `.agents/rules/typescript-strict.md` and are always-on for this repo.

## Skills
On-demand playbooks in `.agents/skills/`; load only the one matching the task.
- `api-route-scaffolding`: building or changing API routes, server actions, or RPC endpoints.
- `pr-review-playbook`: PR prep, diff review, or pre-merge quality check.
