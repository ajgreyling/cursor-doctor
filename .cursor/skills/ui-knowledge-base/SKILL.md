---
name: ui-knowledge-base
description: Use for "where is X?" and "how do I do Y?" questions about cursor-doctor commands, docs, and workflow.
---

# UI Knowledge Base

## Purpose

Answer navigation and usage questions quickly by reading project documentation before guessing.

## Primary sources

1. `README.md` (commands, install, operational workflow)
2. `docs/UI_KNOWLEDGE_BASE.md` (command map and troubleshooting)
3. `docs/AGENTS.md` (file locations, rules, and skill index)

## When to use

- User asks where a command, artifact, or file is located.
- User asks how to run a doctor workflow step.
- User asks what to edit for rules/skills/docs behavior.

## Execution checklist

1. Read the relevant docs first.
2. Return file paths and exact commands.
3. If multiple options exist, recommend the default path/command.
4. If docs and code disagree, call out the mismatch and propose a fix.

## Completeness checklist

- description with trigger terms
- points to doc path
- when to use
