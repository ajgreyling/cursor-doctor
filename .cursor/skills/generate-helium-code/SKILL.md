---
name: generate-helium-code
description: Scaffold new cursor-doctor TypeScript modules and command handlers following existing project patterns.
---

# Generate Project Code

Despite the skill name, this project uses TypeScript. Use this skill to scaffold code in the existing cursor-doctor style.

## When to use

- Adding a new CLI command.
- Adding a new core module under `src/`.
- Adding a new concept or extending catalog/checks.

## Templates

### New module template (`src/<name>.ts`)

```ts
import type { SomeType } from "./types.js";

export function runName(input: SomeType): SomeType {
  // Keep functions focused and deterministic.
  return input;
}
```

### New command integration checklist

1. Add command to `type Command` in `src/index.ts`.
2. Extend `parseCommand()` recognition.
3. Implement `run<Command>()` handler.
4. Wire handler into `switch (command)`.
5. Update `README.md` and docs (`ARCHITECTURE`, `UI_KNOWLEDGE_BASE`, optionally `openapi.yaml`).

## Guardrails

- Keep pure logic in dedicated modules; avoid bloating `src/index.ts`.
- Reuse existing types from `src/types.ts`.
- Use clear errors and let top-level `main().catch(...)` handle exit behavior.
- Preserve deterministic output for auditability.

## Completeness checklist

- templates or patterns
- when to use
- checklist for new code
