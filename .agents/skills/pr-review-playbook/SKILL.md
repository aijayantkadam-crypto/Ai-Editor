---
name: pr-review-playbook
description: Use when preparing a pull request, reviewing a git diff, or running a pre-merge quality check - audits changes for security issues, TypeScript regressions, edge cases, and scope creep, then outputs a severity-grouped review report with a verification checklist. Trigger on "review my changes", "audit this diff", "ready to merge", "pre-merge check", "write the PR review".
---

# PR Review Playbook

Audit one diff and return a merge decision with a structured report.

## Steps
1. Establish scope and run gates: list changed files (`git status`, `git diff --stat <base>`), then run typecheck, lint, and the relevant test suites; record exact commands and results.
2. Security audit: missing auth/authz on new routes, unvalidated external input, exposed secrets or tokens in the diff, XSS (`dangerouslySetInnerHTML`, raw HTML), injection (SQL, command), unjustified new dependencies.
3. TypeScript regressions: new `any` usage, type assertions on external data, `@ts-ignore`, unhandled promises, relaxed strict flags.
4. Edge cases and gaps: null/empty/boundary inputs, unhandled error paths, race conditions, missing tests for new behavior, migrations without a rollback story.
5. Scope check: flag changes unrelated to the task as unintended; do not silently review past them.
6. Produce the report (format below), grouped by severity, then stop with a decision.

## Report format
```
## PR Review: <branch or title>
Decision: READY | CHANGES REQUESTED
Gates: typecheck <pass/fail> | lint <pass/fail> | tests <n passed, n failed>

### Blockers
- [file:line] issue -> required fix

### Suggestions
- [file:line] issue -> suggested fix

### Nits
- [file:line] note

### Verification checklist
- [ ] All blockers resolved
- [ ] Tests cover new behavior
- [ ] No secrets in diff
- [ ] No out-of-scope changes
```

## Verification checks
- [ ] Every finding cites `file:line` with an actionable fix.
- [ ] Gates were actually run, not assumed.
- [ ] Any blocker forces Decision: CHANGES REQUESTED.
- [ ] Out-of-scope changes are listed, not ignored.

## References
- Security and TypeScript regression categories: see `AGENTS.md` (Workspace rules) and `.agents/rules/typescript-strict.md`.
