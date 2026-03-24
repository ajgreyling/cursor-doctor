# Cursor Doctor Architecture

## Overview

`cursor-doctor` is a TypeScript CLI that audits a project for documentation-quality artifacts and generates a remediation plan. The runtime flow is:

1. Discover candidate artifacts.
2. Match artifacts to a concept catalog.
3. Compute gaps and completeness.
4. Emit a prescription markdown file with YAML todos.

## Runtime flow

```mermaid
flowchart TD
  cli[CLI Command] --> cfg[resolveConceptProfile]
  cfg --> concepts[buildEffectiveConcepts]
  concepts --> scan[scanProject]
  scan --> artifacts[FoundArtifact[]]
  artifacts --> analyze[analyze(concepts)]
  analyze --> auditResult[AuditResult]
  auditResult --> plan[buildPrescriptionPlan(concepts)]
  plan --> markdown[prescriptionToMarkdown]
  markdown --> file[cursor-doctor-prescription-plan.md]
```

## Main components

| Component | Path | Responsibility |
|---|---|---|
| CLI entry | `src/index.ts` | Parse command/options and orchestrate generate/audit/read flows |
| Artifact scanner | `src/scanner.ts` | Discover markdown/config artifacts and extract frontmatter/preview |
| Concept profile loader | `src/concept-config.ts` | Load project-specific concept profile from package.json or YAML fallback |
| Analyzer | `src/analyzer.ts` | Match discovered artifacts to concepts and classify `found`/`incomplete` |
| Concept catalog | `src/catalog.ts` | Define concept tiers, file patterns, checks, and generation prompts |
| Prescription builder | `src/prescription.ts` | Build ordered todos and serialize plan markdown |
| Shared types | `src/types.ts` | Define canonical data shapes used across modules |

## Command behavior

- `generate`:
  - scans + analyzes project
  - builds prescription
  - writes markdown output file (default `cursor-doctor-prescription-plan.md`)
- `audit`:
  - scans + analyzes project
  - prints summary or JSON payload (`--json`)
- `read`:
  - reads and prints one file (`--file`)

## Discovery and matching model

### Discovery

`scanProject()` uses `fast-glob` patterns across docs/rules/skills/config paths and ignores build artifacts (`node_modules`, `dist`, `build`, `.git`).

### Matching

`analyze()` runs two passes:

1. **Pattern pass:** concept file-pattern matching.
2. **Signal pass:** fallback content-signal matching for unmatched concepts.

Concept completeness is estimated by finding expected checklist phrases in content previews.

## Concept profile resolution

`resolveConceptProfile()` applies this precedence:

1. `package.json` -> `cursorDoctor`
2. `.cursor/cursor-doctor.concepts.yaml`
3. built-in defaults only

`buildEffectiveConcepts()` then merges profile concepts by ID:

- same ID -> override existing concept
- new ID -> append custom concept
- `artifact-sync` is always present and remains the final todo

## Output contract

The generated prescription always contains:

- top-level audit metadata (`audited_at`, `health_score`, totals)
- ordered todos by tier
- mandatory final `artifact-sync` todo

## Integration boundaries

- File system:
  - reads repository artifacts
  - writes one generated plan file
- Process:
  - stdout for audit/help/read output
  - non-zero exit on unhandled errors

## Architecture completeness checklist

- high-level design or diagram
- main components
- data flow or API overview
