import { CONCEPTS } from "./catalog.js";
import type { Concept, ConceptTier } from "./types.js";
import type { AuditResult, ConceptMatch, FoundArtifact } from "./types.js";

/**
 * Check if a file path matches a glob-like pattern.
 * Supports ** (any path segment), * (within segment), and literal paths.
 */
function pathMatchesPattern(path: string, pattern: string): boolean {
  const p = path.replace(/\\/g, "/");
  let pat = pattern.replace(/\\/g, "/");
  if (pat.startsWith("**/")) pat = pat.slice(3);
  if (p === pat || p.endsWith("/" + pat)) return true;
  if (pat.endsWith("/**")) return p.startsWith(pat.slice(0, -3));
  if (pat.includes("*")) {
    const parts = pat.split("*").map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    const re = new RegExp("^" + parts.join("[^/]*") + "$");
    return re.test(p);
  }
  return p.includes(pat);
}

/**
 * Check if content (summary + preview) contains any of the content signals (case-insensitive).
 */
function hasContentSignals(content: string, signals: string[]): boolean {
  const lower = content.toLowerCase();
  return signals.some((s) => lower.includes(s.toLowerCase()));
}

/**
 * Count how many completeness checks appear in content (for incomplete detection).
 */
function countCompletenessInContent(content: string, checks: string[]): number {
  const lower = content.toLowerCase();
  return checks.filter((c) => lower.includes(c.toLowerCase())).length;
}

/**
 * Run two-pass matching: pattern match first, then content-signal match for unmatched artifacts.
 * Produces ConceptMatch[] and list of concept IDs with no match (gaps).
 */
export function analyze(
  projectPath: string,
  artifacts: FoundArtifact[],
  concepts: Concept[] = CONCEPTS
): AuditResult {
  const auditedAt = new Date().toISOString();
  const matches: ConceptMatch[] = [];
  const matchedArtifactPaths = new Set<string>();
  const matchedConceptIds = new Set<string>();

  // Pass 1: pattern match — each concept gets at most one artifact (first match)
  for (const concept of concepts) {
    if (concept.tier === "final") continue; // artifact-sync handled separately in prescription
    for (const art of artifacts) {
      if (matchedArtifactPaths.has(art.path)) continue;
      const matched = concept.filePatterns.some((pat) => pathMatchesPattern(art.path, pat));
      if (matched) {
        const completenessCount = countCompletenessInContent(
          (art.contentPreview || "") + " " + art.summary,
          concept.completenessChecks
        );
        const totalChecks = concept.completenessChecks.length;
        const status: ConceptMatch["status"] =
          totalChecks > 0 && completenessCount < totalChecks ? "incomplete" : "found";
        const details =
          status === "incomplete"
            ? `Missing: ${concept.completenessChecks.filter((c) => !(art.contentPreview || "").toLowerCase().includes(c.toLowerCase())).slice(0, 3).join(", ")}`
            : undefined;
        matches.push({
          conceptId: concept.id,
          conceptName: concept.name,
          tier: concept.tier,
          status,
          foundAt: art.path,
          summary: art.summary.slice(0, 200),
          details,
        });
        matchedArtifactPaths.add(art.path);
        matchedConceptIds.add(concept.id);
        break;
      }
    }
  }

  // Pass 2: content signal match for concepts still unmatched and artifacts still unmatched
  for (const concept of concepts) {
    if (concept.tier === "final" || matchedConceptIds.has(concept.id)) continue;
    for (const art of artifacts) {
      if (matchedArtifactPaths.has(art.path)) continue;
      const text = (art.contentPreview || "") + " " + art.summary;
      if (hasContentSignals(text, concept.contentSignals)) {
        const completenessCount = countCompletenessInContent(text, concept.completenessChecks);
        const totalChecks = concept.completenessChecks.length;
        const status: ConceptMatch["status"] =
          totalChecks > 0 && completenessCount < totalChecks ? "incomplete" : "found";
        matches.push({
          conceptId: concept.id,
          conceptName: concept.name,
          tier: concept.tier,
          status,
          foundAt: art.path,
          summary: art.summary.slice(0, 200),
        });
        matchedArtifactPaths.add(art.path);
        matchedConceptIds.add(concept.id);
        break;
      }
    }
  }

  // Gaps: concepts that never got a match (excluding artifact-sync which is always "action")
  const gaps = concepts.filter((c) => c.tier !== "final" && !matchedConceptIds.has(c.id)).map((c) => c.id);

  return {
    projectPath,
    auditedAt,
    artifacts,
    matches,
    gaps,
  };
}
