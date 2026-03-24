# UI Knowledge Base

## What this project is

`cursor-doctor` is a CLI, so its "UI" is command-line interactions and generated markdown outputs.

## Command map

| User goal | Command | Output |
|---|---|---|
| Generate prescription plan | `cursor-doctor generate` | `cursor-doctor-prescription-plan.md` |
| Audit concept coverage | `cursor-doctor audit` | terminal summary |
| Audit with machine-readable output | `cursor-doctor audit --json` | JSON payload |
| Read one project file | `cursor-doctor read --file <path>` | file content to stdout |
| Show usage/help | `cursor-doctor help` | usage instructions |

## Common "where is X?" answers

| Question | Answer |
|---|---|
| Where is the generated plan? | `cursor-doctor-prescription-plan.md` in project root (unless `--out` is provided) |
| Where are concept definitions? | `src/catalog.ts` |
| Where is matching logic? | `src/analyzer.ts` |
| Where is file discovery logic? | `src/scanner.ts` |
| Where are rule/skill artifacts? | `.cursor/rules/` and `.cursor/skills/` |

## Core workflows

### Doctor remediation loop

1. Run `cursor-doctor generate`.
2. Open `cursor-doctor-prescription-plan.md`.
3. Complete todos in order.
4. Perform final artifact sync.
5. Re-run `generate` to confirm progress.

### Audit-only loop

1. Run `cursor-doctor audit --json`.
2. Inspect `matches` and `gaps`.
3. Update artifacts or docs as needed.
4. Re-run audit to verify.

## Troubleshooting

| Symptom | Likely cause | Fix |
|---|---|---|
| `read` fails | missing `--file` | provide `--file <path>` |
| No output file from `generate` | build/runtime issue | run `npm run build`, then retry |
| Unexpected `incomplete` concepts | phrase-based completeness checks not matched | add expected checklist wording or improve artifact detail |

## UI documentation completeness checklist

- routes or views
- menu structure
- key controls per view
