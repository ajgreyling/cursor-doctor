import { stringify as stringifyYaml } from "yaml";
import { CONCEPTS, getArtifactSyncConcept, getConceptsOrderedByTier } from "./catalog.js";
import type { Concept } from "./types.js";
import type { ConceptTier, PrescriptionPlan, PrescriptionTodo } from "./types.js";
import type { AuditResult, ConceptMatch } from "./types.js";

const TIER_PRIORITY: Record<ConceptTier | number, PrescriptionTodo["priority"]> = {
  1: "critical",
  2: "high",
  3: "high",
  4: "medium",
  5: "medium",
  6: "low",
  final: "required",
};

function priorityForTier(tier: ConceptTier | number): PrescriptionTodo["priority"] {
  return TIER_PRIORITY[tier] ?? "medium";
}

/**
 * Build prescription todos from audit result: one todo per concept (ordered by tier),
 * then always the artifact-sync todo last.
 */
function buildTodos(result: AuditResult, concepts: Concept[]): PrescriptionTodo[] {
  const ordered = getConceptsOrderedByTier(concepts);
  const matchByConceptId = new Map<string, ConceptMatch>();
  for (const m of result.matches) {
    matchByConceptId.set(m.conceptId, m);
  }
  const gapsSet = new Set(result.gaps);
  const todos: PrescriptionTodo[] = [];

  for (const concept of ordered) {
    if (concept.tier === "final" && concept.id === "artifact-sync") continue; // always appended last
    const match = matchByConceptId.get(concept.id);
    if (match) {
      todos.push({
        id: concept.id,
        tier: concept.tier,
        status: match.status,
        concept: concept.name,
        priority: priorityForTier(concept.tier),
        found_at: match.foundAt,
        details: match.details,
        prompt: match.status === "incomplete" ? concept.generationPrompt : undefined,
      });
    } else if (gapsSet.has(concept.id)) {
      // missing
      todos.push({
        id: concept.id,
        tier: concept.tier,
        status: "missing",
        concept: concept.name,
        priority: priorityForTier(concept.tier),
        prompt: concept.generationPrompt,
      });
    }
  }

  // Always append artifact-sync as final todo
  const syncConcept = getArtifactSyncConcept(concepts);
  todos.push({
    id: syncConcept.id,
    tier: "final",
    status: "action",
    concept: syncConcept.name,
    priority: "required",
    prompt: syncConcept.generationPrompt,
  });

  return todos;
}

/**
 * Compute health score 0-100 from found/missing/incomplete counts.
 */
function healthScore(found: number, missing: number, incomplete: number, total: number): number {
  if (total === 0) return 100;
  const weighted = found * 1 + incomplete * 0.5;
  return Math.round((weighted / total) * 100);
}

/**
 * Build the full prescription plan from an audit result.
 */
export function buildPrescriptionPlan(result: AuditResult, concepts: Concept[] = CONCEPTS): PrescriptionPlan {
  const totalConcepts = concepts.length;
  const found = result.matches.filter((m) => m.status === "found").length;
  const incomplete = result.matches.filter((m) => m.status === "incomplete").length;
  const missing = result.gaps.length;

  const todos = buildTodos(result, concepts);

  return {
    title: "Cursor Doctor Prescription Plan",
    project: result.projectPath,
    audited_at: result.auditedAt,
    health_score: healthScore(found, missing, incomplete, totalConcepts),
    total_concepts: totalConcepts,
    found,
    missing,
    incomplete,
    todos,
  };
}

/**
 * Serialize prescription plan to markdown with YAML frontmatter.
 */
export function prescriptionToMarkdown(plan: PrescriptionPlan): string {
  const frontmatter = {
    title: plan.title,
    project: plan.project,
    audited_at: plan.audited_at,
    health_score: plan.health_score,
    total_concepts: plan.total_concepts,
    found: plan.found,
    missing: plan.missing,
    incomplete: plan.incomplete,
    todos: plan.todos.map((t) => ({
      id: t.id,
      tier: t.tier,
      status: t.status,
      concept: t.concept,
      priority: t.priority,
      ...(t.found_at && { found_at: t.found_at }),
      ...(t.details && { details: t.details }),
      ...(t.prompt && { prompt: t.prompt }),
    })),
  };
  const yaml = stringifyYaml(frontmatter, { lineWidth: 0 });
  const body = [
    "",
    `# ${plan.title}`,
    "",
    `- **Project**: ${plan.project}`,
    `- **Audited**: ${plan.audited_at}`,
    `- **Health score**: ${plan.health_score}% (${plan.found} found, ${plan.incomplete} incomplete, ${plan.missing} missing)`,
    "",
    "## Todos by priority",
    "",
    "Work through the todos in the frontmatter list above. Each todo includes a `prompt` when the concept is missing or incomplete; use it to generate or update the artifact. The **final todo is always \"Update Artifacts\"** — review and update rules, skills, and docs after this session.",
    "",
  ].join("\n");
  return "---\n" + yaml + "---" + body;
}
