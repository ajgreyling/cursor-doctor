import type { Concept, ConceptProfile, ConceptTier } from "./types.js";

/** Reference catalog of 23 concepts in 6 tiers + always-final artifact-sync */
export const CONCEPTS: Concept[] = [
  // Tier 1 - Foundation
  {
    id: "readme",
    name: "Project README",
    tier: 1,
    intent: "Project identity, setup instructions, features, operational flow",
    filePatterns: ["README.md", "readme.md"],
    contentSignals: ["# ", "setup", "install", "getting started", "features", "usage"],
    completenessChecks: ["project name or title", "setup/install steps", "features or capabilities", "how to run or use"],
    generationPrompt:
      "Mine the codebase: inspect package.json or equivalent, main entry points, and config files. Create or expand README.md with project name, one-line description, setup instructions (dependencies, install, run), list of features or capabilities, and operational flow (how to use the app or run tests).",
  },
  {
    id: "project-overview-rule",
    name: "Project Overview Rule",
    tier: 1,
    intent: "Always-apply rule giving AI instant project context",
    filePatterns: [".cursor/rules/project-overview.mdc", ".cursor/rules/project*.mdc"],
    contentSignals: ["project overview", "key terminology", "tech stack", "documentation-first", "alwaysApply"],
    completenessChecks: ["project name and one-line purpose", "key terminology", "tech stack", "alwaysApply: true"],
    generationPrompt:
      "Scan the codebase for README.md, package.json, and top-level config files. Create .cursor/rules/project-overview.mdc with alwaysApply: true containing: project name, one-line purpose, tech stack, key terminology, and documentation-first workflow.",
  },
  {
    id: "file-locations-rule",
    name: "File Locations Rule",
    tier: 1,
    intent: "Always-apply rule mapping purposes to file paths",
    filePatterns: [".cursor/rules/file-locations.mdc", ".cursor/rules/*location*.mdc"],
    contentSignals: ["file locations", "expected file", "location", "path", "purpose", "directory"],
    completenessChecks: ["table or list mapping purpose to path", "alwaysApply or globs", "key entry points"],
    generationPrompt:
      "Mine the codebase for entry points, config files, source directories, and docs. Create .cursor/rules/file-locations.mdc with alwaysApply: true and a table mapping purpose (e.g. frontend app, backend API, migrations, tests) to file or directory paths.",
  },
  {
    id: "agent-workflow-rule",
    name: "Agent Workflow Rule",
    tier: 1,
    intent: "Always-apply rule for planning discipline, build/test steps, and doc-update triggers",
    filePatterns: [".cursor/rules/agent-workflow.mdc", ".cursor/rules/*workflow*.mdc"],
    contentSignals: ["agent workflow", "planning", "build", "test", "documentation", "update when"],
    completenessChecks: ["planning or clarify before implementing", "build and test steps", "when to update which docs"],
    generationPrompt:
      "Create .cursor/rules/agent-workflow.mdc with alwaysApply: true. Include: ask clarifying questions before implementing; always build and fix build errors after code changes; run tests when work is done; and a table or list of key documentation files with 'when to reference' and 'when to update' so the AI keeps docs in sync.",
  },
  // Tier 2 - Architecture
  {
    id: "architecture-doc",
    name: "Architecture Document",
    tier: 2,
    intent: "System design, component relationships, data flow, API contracts",
    filePatterns: ["docs/ARCHITECTURE.md", "docs/architecture.md", "ARCHITECTURE.md", "doc/architecture.md"],
    contentSignals: ["architecture", "component", "data flow", "design", "system", "API", "endpoint"],
    completenessChecks: ["high-level design or diagram", "main components", "data flow or API overview"],
    generationPrompt:
      "Mine the codebase: identify main modules, entry points, and data flow. Create docs/ARCHITECTURE.md (or equivalent) describing system design, main components, how they interact, and API or integration boundaries.",
  },
  {
    id: "data-model-doc",
    name: "Data Model Document",
    tier: 2,
    intent: "Data structures, schemas, type definitions, field mappings",
    filePatterns: ["docs/DATA_MODEL.md", "docs/data-model.md", "docs/DATA_DICTIONARY*.md"],
    contentSignals: ["data model", "schema", "entity", "type", "field", "mapping", "dictionary"],
    completenessChecks: ["entities or types", "key fields or columns", "relationships or mapping"],
    generationPrompt:
      "Mine the codebase for models, schemas, types, and database entities. Create docs/DATA_MODEL.md (or DATA_DICTIONARY) documenting main data structures, key fields, and how they map to code or DB.",
  },
  {
    id: "api-specification",
    name: "API Specification",
    tier: 2,
    intent: "Machine-readable API spec (OpenAPI, GraphQL schema, etc.)",
    filePatterns: ["openapi.yaml", "openapi.yml", "swagger.yaml", "**/openapi*.yaml", "**/*.graphql"],
    contentSignals: ["openapi", "swagger", "paths:", "components:", "graphql", "schema"],
    completenessChecks: ["paths or operations", "request/response shapes or types"],
    generationPrompt:
      "If the project exposes an API, mine routes and payloads from code. Create or generate openapi.yaml (or equivalent) with paths, methods, and request/response schemas. Document at least the main endpoints.",
  },
  // Tier 3 - Development Conventions
  {
    id: "backend-conventions-rules",
    name: "Backend Conventions Rules",
    tier: 3,
    intent: "Backend language/framework patterns, naming, error handling",
    filePatterns: [".cursor/rules/backend*.mdc", ".cursor/rules/*-conventions.mdc"],
    contentSignals: ["backend", "conventions", "naming", "error handling", "resource", "dao", "api"],
    completenessChecks: ["language/framework", "naming", "error handling", "file/package structure"],
    generationPrompt:
      "Mine the backend source: language, framework, package layout, naming patterns, and error handling. Create .cursor/rules/backend-conventions.mdc (and backend-patterns or backend-resources if needed) with globs for backend files, documenting stack, package structure, naming, logging, and how to add new endpoints or modules.",
  },
  {
    id: "frontend-conventions-rules",
    name: "Frontend Conventions Rules",
    tier: 3,
    intent: "Frontend framework patterns, styling, state management",
    filePatterns: [".cursor/rules/frontend*.mdc"],
    contentSignals: ["frontend", "vue", "react", "component", "styling", "state", "tailwind"],
    completenessChecks: ["framework and stack", "layout/styling", "state management", "component patterns"],
    generationPrompt:
      "Mine the frontend source: framework, UI library, styling approach, state management. Create .cursor/rules/frontend-conventions.mdc with globs for frontend files, documenting stack, layout, styling tokens, and component patterns.",
  },
  {
    id: "database-conventions-rule",
    name: "Database Conventions Rule",
    tier: 3,
    intent: "Migration naming, idempotent patterns, query conventions",
    filePatterns: [".cursor/rules/sql*.mdc", ".cursor/rules/database*.mdc", ".cursor/rules/*migration*.mdc"],
    contentSignals: ["migration", "sql", "idempotent", "CREATE TABLE", "schema"],
    completenessChecks: ["migration location and naming", "idempotent patterns", "write order if applicable"],
    generationPrompt:
      "Mine the project for SQL migrations or schema definitions. Create .cursor/rules/sql-migrations.mdc (or database-conventions) with globs for *.sql or migration dirs, documenting migration naming, idempotent patterns (IF NOT EXISTS, ON CONFLICT), and any write order.",
  },
  {
    id: "lessons-learnt-rule",
    name: "Lessons Learnt Rule",
    tier: 3,
    intent: "Accumulated gotchas, workarounds, and hard-won knowledge",
    filePatterns: [".cursor/rules/lessons*.mdc", ".cursor/rules/gotchas*.mdc"],
    contentSignals: ["lessons", "learnt", "gotcha", "workaround", "do not", "avoid", "important"],
    completenessChecks: ["sectioned by area", "actionable do/don't", "alwaysApply or referenced in workflow"],
    generationPrompt:
      "Create .cursor/rules/lessons-learnt.mdc with alwaysApply: true. Seed it with any obvious pitfalls from the codebase (e.g. import order, error handling, testing quirks). Structure by area (e.g. Import, Frontend, API) and use bullet points for do/don't. Link to docs/AGENTS.md if present.",
  },
  // Tier 4 - AI Knowledge and Skills
  {
    id: "agents-doc",
    name: "Agents Document",
    tier: 4,
    intent: "Comprehensive agent guide combining all conventions and file locations",
    filePatterns: ["docs/AGENTS.md", "AGENTS.md", "docs/agents.md"],
    contentSignals: ["agent", "conventions", "file locations", "rules", "skills", "workflow"],
    completenessChecks: ["file locations table", "conventions summary", "rules and skills listed"],
    generationPrompt:
      "Create docs/AGENTS.md (or AGENTS.md at root). Consolidate: expected file locations (from codebase), build/test commands, list of .cursor/rules and .cursor/skills with one-line descriptions, and when to update which docs. Reference agent-workflow.mdc for the update discipline.",
  },
  {
    id: "knowledge-base-skill",
    name: "Knowledge Base Skill",
    tier: 4,
    intent: "Skill that teaches AI to answer domain questions from docs",
    filePatterns: [".cursor/skills/*knowledge*/SKILL.md", ".cursor/skills/*ui*base*/SKILL.md"],
    contentSignals: ["knowledge base", "answer.*question", "read.*doc", "where.*find", "how to"],
    completenessChecks: ["description with trigger terms", "points to doc path", "when to use"],
    generationPrompt:
      "Identify the main doc that answers 'where is X?' and 'how do I do Y?' (e.g. UI_KNOWLEDGE_BASE.md or README). Create .cursor/skills/ui-knowledge-base/SKILL.md (or similar name) that tells the agent to read that doc when users ask about navigation, features, or how to perform tasks. Include the doc path and trigger scenarios in the description.",
  },
  {
    id: "code-generation-skill",
    name: "Code Generation Skill",
    tier: 4,
    intent: "Skill with templates for scaffolding project-pattern code",
    filePatterns: [".cursor/skills/*generate*/SKILL.md", ".cursor/skills/*code*/SKILL.md", ".cursor/skills/*scaffold*/SKILL.md"],
    contentSignals: ["generate", "template", "scaffold", "pattern", "follow project"],
    completenessChecks: ["templates or patterns", "when to use", "checklist for new code"],
    generationPrompt:
      "Mine the codebase for repeated patterns (e.g. Resource, Model, DAO, Component). Create .cursor/skills/generate-helium-code (or similar) with SKILL.md describing when to use it and a templates.md or inline templates. Include a checklist: follow package structure, naming, and patterns from existing files.",
  },
  {
    id: "operational-skills",
    name: "Operational Skills",
    tier: 4,
    intent: "Skills for restart, clean, seed, deploy automation",
    filePatterns: [".cursor/skills/restart/SKILL.md", ".cursor/skills/clean*/SKILL.md", ".cursor/skills/*sample*/SKILL.md", ".cursor/skills/*seed*/SKILL.md"],
    contentSignals: ["restart", "clean", "seed", "populate", "deploy", "run script"],
    completenessChecks: ["at least one operational skill", "script path or command", "when to use"],
    generationPrompt:
      "Identify scripts for restart, clean DB, seed data, or deploy. Create .cursor/skills for each: e.g. restart/SKILL.md (run restart script when user says restart), clean-database/SKILL.md (run cleanup before re-import), populate-sample-data/SKILL.md (seed DB and optionally restart). Each skill: description with trigger phrases, command or script path, prerequisites.",
  },
  {
    id: "dependency-management-skill",
    name: "Dependency Management Skill",
    tier: 4,
    intent: "Skill for managing package versions and repositories",
    filePatterns: [".cursor/skills/*depend*/SKILL.md", ".cursor/skills/*maven*/SKILL.md", ".cursor/skills/*npm*/SKILL.md"],
    contentSignals: ["dependency", "version", "repository", "package", "maven", "npm"],
    completenessChecks: ["current versions", "where to check", "how to add or upgrade"],
    generationPrompt:
      "Mine package.json, pom.xml, or equivalent for dependency management. Create .cursor/skills/dependency-management (or helium-dependencies, npm-deps) with SKILL.md: current key versions, repository config if custom, and when to use (adding deps, upgrading, checking versions).",
  },
  // Tier 5 - Quality and Documentation
  {
    id: "testing-spec",
    name: "Testing Spec",
    tier: 5,
    intent: "Testing requirements (BDD, unit tests, e2e, coverage expectations)",
    filePatterns: ["docs/BDD*.md", "docs/*test*.md", "docs/*spec*.md", "**/BDD_SPEC.md"],
    contentSignals: ["bdd", "test", "spec", "coverage", "e2e", "unit test", "acceptance"],
    completenessChecks: ["testing approach", "how to run tests", "coverage or e2e if relevant"],
    generationPrompt:
      "Mine the project for test framework, test dirs, and any BDD or e2e docs. Create docs/BDD_SPEC.md or docs/TESTING.md describing testing approach, how to run unit and e2e tests, and any coverage or acceptance criteria.",
  },
  {
    id: "accessibility-doc",
    name: "Accessibility Document",
    tier: 5,
    intent: "Accessibility requirements and patterns",
    filePatterns: ["docs/ACCESSIBILITY.md", "docs/accessibility.md", "docs/a11y.md"],
    contentSignals: ["accessibility", "a11y", "aria", "screen reader", "keyboard", "focus"],
    completenessChecks: ["key a11y requirements", "inputs and buttons", "skip link or landmarks"],
    generationPrompt:
      "If the project has a UI, create docs/ACCESSIBILITY.md with requirements: labeled inputs, button/link accessibility, skip link and main landmark, and any project-specific a11y patterns. Reference from frontend rules.",
  },
  {
    id: "style-guide",
    name: "Style Guide",
    tier: 5,
    intent: "Visual style guide, design tokens, component patterns",
    filePatterns: ["docs/STYLE.md", "docs/style.md", "docs/DESIGN.md", "docs/CORPORATE*.md"],
    contentSignals: ["style", "design", "token", "theme", "component", "colour", "typography"],
    completenessChecks: ["tokens or theme", "component usage", "do/don't examples"],
    generationPrompt:
      "Mine the frontend for theme, tokens, and shared components. Create docs/STYLE.md (or CORPORATE_IDENTITY) documenting design tokens, theme usage, and component/layout patterns so the AI can match existing style.",
  },
  {
    id: "ui-documentation",
    name: "UI Documentation",
    tier: 5,
    intent: "UI navigation reference, features, routes, controls",
    filePatterns: ["docs/UI_KNOWLEDGE_BASE.md", "docs/ui*.md", "docs/NAVIGATION.md"],
    contentSignals: ["navigation", "route", "menu", "view", "control", "button", "filter"],
    completenessChecks: ["routes or views", "menu structure", "key controls per view"],
    generationPrompt:
      "Mine the frontend for routes, menu items, and major views. Create docs/UI_KNOWLEDGE_BASE.md (or NAVIGATION.md) listing routes, menu options, and for each view the main input/output controls. Keep it the single source for 'where is X?' and 'how do I do Y?'.",
  },
  // Tier 6 - Infrastructure
  {
    id: "mcp-config",
    name: "MCP Config",
    tier: 6,
    intent: "MCP server configuration for AI tool integrations",
    filePatterns: [".cursor/mcp.json"],
    contentSignals: ["mcpServers", "command", "args"],
    completenessChecks: ["at least one server or empty object", "valid JSON"],
    generationPrompt:
      "Create .cursor/mcp.json with an mcpServers object. Add entries for any MCP servers the project uses (e.g. dbhub for DB queries). Format: {\"mcpServers\": {\"name\": {\"command\": \"npx\", \"args\": [\"-y\", \"package\"]}}}.",
  },
  {
    id: "container-config",
    name: "Container Config",
    tier: 6,
    intent: "Docker/container configuration",
    filePatterns: ["docker-compose.yml", "docker-compose.yaml", "Dockerfile", "docker/Dockerfile"],
    contentSignals: ["docker", "compose", "image", "service", "build"],
    completenessChecks: ["services or build steps", "ports or volumes if relevant"],
    generationPrompt:
      "If the project runs in containers, ensure docker-compose.yml or Dockerfile exists and documents services, build, and run. If missing, mine the repo for run scripts and dependencies to draft a minimal Dockerfile or compose file.",
  },
  {
    id: "ci-cd-config",
    name: "CI/CD Config",
    tier: 6,
    intent: "CI/CD pipeline configuration",
    filePatterns: [".github/workflows/*.yml", ".github/workflows/*.yaml", ".gitlab-ci.yml", "Jenkinsfile", "azure-pipelines.yml"],
    contentSignals: ["workflow", "job", "step", "build", "test", "deploy"],
    completenessChecks: ["build and test steps", "on push or PR"],
    generationPrompt:
      "If the project uses CI, ensure workflow files exist and run build and test. If missing, create a minimal GitHub Actions (or equivalent) workflow that installs deps, runs build, and runs tests on push/PR.",
  },
  // Always-final: artifact sync
  {
    id: "artifact-sync",
    name: "Update Artifacts",
    tier: "final",
    intent: "Review and update all cursor-doctor artifacts as the final step of every plan or coding session",
    filePatterns: [".cursor/skills/artifact-sync/SKILL.md", ".cursor/skills/update-artifacts/SKILL.md"],
    contentSignals: ["artifact", "update.*doc", "final.*step", "session end", "review.*rules", "sync"],
    completenessChecks: ["instructs to review rules, skills, docs", "final todo or session end"],
    generationPrompt:
      "Review all cursor-doctor artifacts (rules in .cursor/rules/, skills in .cursor/skills/, docs in docs/ and README.md) and update any that are affected by changes made during this session. Check each .mdc rule's scope against modified files, verify SKILL.md instructions match current patterns, and ensure README.md reflects the current state of the project.",
  },
];

/** Get concepts ordered by tier (1..6, then "final") */
export function getConceptsOrderedByTier(concepts: Concept[] = CONCEPTS): Concept[] {
  const order: (ConceptTier | number)[] = [1, 2, 3, 4, 5, 6, "final"];
  return [...concepts].sort((a, b) => {
    const ai = order.indexOf(a.tier);
    const bi = order.indexOf(b.tier);
    return ai - bi;
  });
}

/** Get the artifact-sync concept (always appended last in prescription) */
export function getArtifactSyncConcept(concepts: Concept[] = CONCEPTS): Concept {
  const c = concepts.find((x) => x.id === "artifact-sync");
  if (!c) throw new Error("artifact-sync concept not found");
  return c;
}

/**
 * Merge built-in concepts with an optional project concept profile.
 * Concepts in the profile override built-ins by id or append if new.
 */
export function buildEffectiveConcepts(profile?: ConceptProfile): Concept[] {
  const includeDefaultCatalog = profile?.includeDefaultCatalog !== false;
  const base = includeDefaultCatalog ? [...CONCEPTS] : [];
  const byId = new Map<string, Concept>();

  for (const concept of base) {
    byId.set(concept.id, concept);
  }

  for (const concept of profile?.concepts ?? []) {
    byId.set(concept.id, concept);
  }

  // artifact-sync is required by design as final todo
  if (!byId.has("artifact-sync")) {
    const defaultSync = getArtifactSyncConcept(CONCEPTS);
    byId.set(defaultSync.id, defaultSync);
  }
  const resolvedSync = byId.get("artifact-sync");
  if (resolvedSync && resolvedSync.tier !== "final") {
    byId.set("artifact-sync", { ...resolvedSync, tier: "final" });
  }

  return [...byId.values()];
}

