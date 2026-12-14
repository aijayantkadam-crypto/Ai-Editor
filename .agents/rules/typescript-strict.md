# TypeScript Strict Rules (always-on)

Applies to every `.ts`/`.tsx` file in this workspace. Top-level workspace guardrails (secrets, DB access, running checks) live in `AGENTS.md`.

1. Compiler: `"strict": true` stays enabled in `tsconfig.json`. Do not relax flags, add `@ts-ignore`/`@ts-expect-error` without a one-line justification comment, or use `any`; prefer `unknown` + narrowing, generics, or Zod inference (`z.infer<typeof Schema>`).
2. Boundaries: every external payload (request body, query, headers, cookies, webhook, form data, env var) is parsed with a Zod schema at the point of entry. `process.env` values pass through a schema in a single env module; never read `process.env` ad hoc in feature code.
3. Types over casts: `as SomeType` on external data is forbidden. Internal casts require a comment explaining why the invariant holds.
4. No unhandled promises: every `Promise` is awaited, `.catch`ed, or explicitly `void`ed.

Verification: run the typecheck and lint commands listed in `AGENTS.md` before finishing.
