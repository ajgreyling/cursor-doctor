---
name: restart
description: Rebuild cursor-doctor and regenerate the prescription when the user asks to restart, rerun, or refresh doctor outputs.
---

# Restart Workflow

## When to use

- User says "restart", "rerun doctor", "refresh plan", or equivalent.
- You changed docs/rules/skills/code and need a fresh prescription output.

## Commands

Run from project root:

```bash
npm install
npm run build
node dist/index.js generate
```

Optional checks:

```bash
node dist/index.js audit --json
```

## Validation

1. Ensure build succeeds.
2. Ensure `cursor-doctor-prescription-plan.md` is regenerated.
3. Confirm expected todo and health-score movement after changes.

## Completeness checklist

- at least one operational skill
- script path or command
- when to use
