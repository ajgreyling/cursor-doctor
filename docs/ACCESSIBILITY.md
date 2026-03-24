# Accessibility Standards

## Scope

This project is a CLI and documentation-first repository. Accessibility focuses on command usability and readable documentation.

## CLI accessibility requirements

- Provide clear command names and predictable flags.
- Return actionable error messages for invalid usage.
- Ensure help output is concise and structured for terminal readers.
- Avoid color-only meaning in output (plain text must remain understandable).

## Documentation accessibility requirements

- Use descriptive heading hierarchy (`#`, `##`, `###`) with logical order.
- Use meaningful link text (avoid "click here").
- Prefer tables and bullets for scannable command/reference data.
- Keep code blocks complete enough to run without hidden assumptions.

## Writing and readability

- Keep paragraphs short and task-focused.
- Use plain language and define project terms.
- Use consistent terminology across README/docs/rules/skills.

## Continuous checks

- When docs are updated, verify links and command examples remain valid.
- When command behavior changes, update docs in the same change set.

## Accessibility completeness checklist

- key a11y requirements
- inputs and buttons
- skip link or landmarks
