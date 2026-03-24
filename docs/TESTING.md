# Testing Guide

## Testing strategy

`cursor-doctor` is validated through build verification and command-level smoke checks.

## Prerequisites

| Requirement | Value |
|---|---|
| Node.js | `>=18` |
| npm | latest stable |
| Working directory | project root |

## Baseline validation

```bash
npm install
npm run build
```

Expected result: successful TypeScript compilation to `dist/`.

## Command smoke tests

### 1) Generate prescription

```bash
node dist/index.js generate --project .
```

Expected result:

- exits with code `0`
- writes `cursor-doctor-prescription-plan.md`

### 2) Audit summary

```bash
node dist/index.js audit --project .
```

Expected result:

- exits with code `0`
- prints project/audit/match/gap summary

### 3) Audit JSON

```bash
node dist/index.js audit --project . --json
```

Expected result:

- valid JSON payload with `artifacts`, `matches`, and `gaps`

### 4) Read file

```bash
node dist/index.js read --project . --file README.md
```

Expected result:

- prints file content to stdout

## Concept profile smoke checks

### 5) package.json profile

1. Add `cursorDoctor` in target project `package.json` with at least one custom concept.
2. Run:

```bash
node dist/index.js audit --project <target-project>
```

Expected result:

- output includes `Concept profile: package-json`
- concept count reflects merged/overridden concepts

### 6) YAML fallback profile

1. Remove or omit root `package.json` profile in target project.
2. Add `.cursor/cursor-doctor.concepts.yaml` in target project.
3. Run:

```bash
node dist/index.js audit --project <target-project>
```

Expected result:

- output includes `Concept profile: yaml-file`
- custom concepts appear in `matches`/`gaps` when using `--json`

## Regression checklist for feature changes

- [ ] Build passes.
- [ ] Updated command behavior reflected in `README.md`.
- [ ] `docs/ARCHITECTURE.md` and `docs/DATA_MODEL.md` updated for structural changes.
- [ ] Regenerated prescription reflects expected concept outcomes.

## Testing completeness checklist

- testing approach
- how to run tests
- coverage or e2e if relevant
