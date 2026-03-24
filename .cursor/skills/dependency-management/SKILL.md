---
name: dependency-management
description: Manage cursor-doctor dependencies, upgrades, and release safety checks.
---

# Dependency Management

## Current dependency context

- Runtime deps: `fast-glob`, `yaml`
- Dev deps: `typescript`, `@types/node`, `husky`
- Runtime requirement: Node.js `>=18`

Source of truth: `package.json` and `package-lock.json`.

## When to use

- Adding a new dependency.
- Upgrading existing dependency versions.
- Investigating build or runtime issues caused by package changes.

## Workflow

1. Add/upgrade with npm commands (no manual lockfile editing).
2. Run `npm install`.
3. Run `npm run build`.
4. Smoke-test commands (`generate`, `audit`, `read`).
5. Update docs if command behavior or requirements changed.

## Guardrails

- Prefer stable latest compatible versions unless the user requests pinning.
- Keep dependencies minimal; avoid adding packages for simple built-in functionality.
- If adding a dependency with security/licensing implications, document rationale in the PR/notes.

## Completeness checklist

- current versions
- where to check
- how to add or upgrade
