# AGENTS.md — Cursor Doctor

This project is a TypeScript CLI that audits repositories for documentation/rules/skills concepts and generates a prescription remediation plan.

## Repository layout

| Path | Purpose |
|---|---|
| `src/index.ts` | CLI entry and command routing |
| `src/scanner.ts` | Artifact discovery and frontmatter extraction |
| `src/analyzer.ts` | Concept matching and gap detection |
| `src/catalog.ts` | Reference concept catalog |
| `src/prescription.ts` | Todo synthesis and markdown serialization |
| `src/types.ts` | Shared data model types |
| `.cursor/rules/` | Cursor project rules |
| `.cursor/skills/` | Cursor project skills |
| `docs/` | Architecture and process documentation |

## Build and run

```bash
npm install
npm run build
node dist/index.js generate
node dist/index.js audit --json
```

## Rules index

| Rule | Intent |
|---|---|
| `.cursor/rules/cursor-doctor.mdc` | Doctor workflow behavior for prescription sessions |
| `.cursor/rules/required-cursor-doctor-skill.mdc` | Enforces presence of cursor-doctor skill |
| `.cursor/rules/project-overview.mdc` | Always-on project context |
| `.cursor/rules/file-locations.mdc` | Purpose-to-path map |
| `.cursor/rules/agent-workflow.mdc` | Clarify/build/test/doc-sync discipline |
| `.cursor/rules/backend-conventions.mdc` | TypeScript CLI implementation conventions |
| `.cursor/rules/frontend-conventions.mdc` | Documentation presentation conventions |
| `.cursor/rules/sql-migrations.mdc` | SQL policy for future DB artifacts |
| `.cursor/rules/lessons-learnt.mdc` | Practical gotchas and reminders |

## Skills index

| Skill | Intent |
|---|---|
| `.cursor/skills/cursor-doctor/SKILL.md` | Run doctor CLI and execute frontmatter todos |
| `.cursor/skills/ui-knowledge-base/SKILL.md` | Answer where/how questions from docs |
| `.cursor/skills/generate-helium-code/SKILL.md` | Scaffold TypeScript modules in project style |
| `.cursor/skills/restart/SKILL.md` | Rebuild and regenerate prescription workflow |
| `.cursor/skills/dependency-management/SKILL.md` | Manage dependencies and version checks |

## Documentation update discipline

When making changes, update related docs in the same change set:

| Document | Reference when | Update when |
|---|---|---|
| `README.md` | command behavior or setup changes | install/usage/features/publishing changes |
| `docs/ARCHITECTURE.md` | runtime flow changes | scanner/analyzer/prescription design changes |
| `docs/DATA_MODEL.md` | types/schemas/frontmatter changes | concept or payload structure changes |
| `docs/TESTING.md` | validation approach changes | command/test workflow changes |
| `docs/UI_KNOWLEDGE_BASE.md` | user asks where/how | command map or usage flows change |
| `.cursor/rules/*.mdc` | conventions/workflow changes | any rule scope/content changes |
| `.cursor/skills/**/SKILL.md` | behavior automation changes | any trigger/command/process changes |

## Expected end-of-task checks

1. `npm run build` passes.
2. Relevant command smoke checks pass (`generate`, `audit`, `read`).
3. Prescription regenerated and reviewed for expected gap movement.
4. Final artifact sync completed.

## AGENTS completeness checklist

- file locations table
- conventions summary
- rules and skills listed
