/**
 * Shared types for the Cursor Doctor MCP server.
 */

/** Tier for ordering concepts (1-6) or "final" for always-last artifact-sync */
export type ConceptTier = 1 | 2 | 3 | 4 | 5 | 6 | "final";

/** A single concept in the reference catalog */
export interface Concept {
  id: string;
  name: string;
  tier: ConceptTier;
  intent: string;
  filePatterns: string[];
  contentSignals: string[];
  completenessChecks: string[];
  generationPrompt: string;
}

/** Project-level concept profile configuration */
export interface ConceptProfile {
  /** If false, ignore built-in concepts except required final artifact-sync */
  includeDefaultCatalog?: boolean;
  /** Concepts to add or override by id */
  concepts?: Concept[];
}

/** Resolved concept profile source details */
export interface ConceptProfileResolution {
  source: "package-json" | "yaml-file" | "default";
  profile: ConceptProfile;
}

/** An artifact discovered by the scanner */
export interface FoundArtifact {
  path: string;
  summary: string;
  frontmatter: Record<string, unknown> | null;
  /** First N lines of content used for summary (for semantic matching) */
  contentPreview?: string;
}

/** Result of matching a concept to an artifact (or gap) */
export interface ConceptMatch {
  conceptId: string;
  conceptName: string;
  tier: ConceptTier;
  status: "found" | "missing" | "incomplete";
  foundAt?: string;
  summary?: string;
  details?: string;
}

/** Full result of auditing a project */
export interface AuditResult {
  projectPath: string;
  auditedAt: string;
  artifacts: FoundArtifact[];
  matches: ConceptMatch[];
  /** Concept IDs that have no matching artifact */
  gaps: string[];
}

/** A single todo in the prescription plan */
export interface PrescriptionTodo {
  id: string;
  tier: ConceptTier | number;
  status: "missing" | "incomplete" | "found" | "action";
  concept: string;
  priority: "critical" | "required" | "high" | "medium" | "low";
  found_at?: string;
  details?: string;
  prompt?: string;
}

/** The full prescription plan (frontmatter + structure) */
export interface PrescriptionPlan {
  title: string;
  project: string;
  audited_at: string;
  health_score: number;
  total_concepts: number;
  found: number;
  missing: number;
  incomplete: number;
  todos: PrescriptionTodo[];
}
