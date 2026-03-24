import fg from "fast-glob";
import { readFile } from "fs/promises";
import { join } from "path";
import { parse as parseYaml } from "yaml";
import type { FoundArtifact } from "./types.js";

const PREVIEW_LINES = 30;
const TEXT_EXT = [".md", ".mdc"];
const CONFIG_EXT = [".yaml", ".yml", ".json"];

/** Glob patterns used to discover artifacts (relative to project root) */
const DISCOVERY_PATTERNS = [
  "**/*.md",
  "**/*.mdc",
  "**/SKILL.md",
  ".cursor/**/*.mdc",
  ".cursor/**/SKILL.md",
  "**/openapi.yaml",
  "**/openapi.yml",
  "**/swagger.yaml",
  ".cursor/**/*.json",
  ".cursor/**/*.yml",
  ".cursor/**/*.yaml",
  "docker-compose.yml",
  "docker-compose.yaml",
  "Dockerfile",
  ".github/workflows/*.yml",
  ".github/workflows/*.yaml",
];

/** Directories to ignore when scanning */
const IGNORE = ["**/node_modules/**", "**/dist/**", "**/build/**", "**/.git/**"];

/**
 * Extract YAML frontmatter and body from markdown-like content.
 * Returns { frontmatter, body } or { frontmatter: null, body: fullContent }.
 */
function extractFrontmatter(content: string): {
  frontmatter: Record<string, unknown> | null;
  body: string;
} {
  const start = "---\n";
  if (!content.startsWith(start)) {
    return { frontmatter: null, body: content };
  }
  const endIndex = content.indexOf("\n---", start.length);
  if (endIndex === -1) {
    return { frontmatter: null, body: content };
  }
  const raw = content.slice(start.length, endIndex);
  const body = content.slice(endIndex + 4).trimStart();
  try {
    const frontmatter = parseYaml(raw) as Record<string, unknown>;
    return { frontmatter: frontmatter && typeof frontmatter === "object" ? frontmatter : null, body };
  } catch {
    return { frontmatter: null, body };
  }
}

/**
 * Build a short summary from body (first N lines): first # heading, or first non-empty paragraph.
 */
function summarizeBody(body: string, maxLines: number): string {
  const lines = body.split(/\r?\n/).slice(0, maxLines);
  for (const line of lines) {
    const h1 = line.match(/^#\s+(.+)$/);
    if (h1) return h1[1].trim();
  }
  for (const line of lines) {
    const t = line.trim();
    if (t && !t.startsWith("#") && !t.startsWith("-") && t.length > 10) {
      return t.length > 120 ? t.slice(0, 117) + "..." : t;
    }
  }
  return lines.join(" ").trim().slice(0, 120) || "(no summary)";
}

/**
 * Scan project at projectPath and return all discovered artifacts with path, summary, frontmatter, and content preview.
 */
export async function scanProject(projectPath: string): Promise<FoundArtifact[]> {
  const cwd = projectPath;
  const rawPaths = await fg(DISCOVERY_PATTERNS, { cwd, ignore: IGNORE, absolute: false, dot: true });
  const normalized = [...new Set(rawPaths)];

  const results: FoundArtifact[] = [];

  for (const rel of normalized) {
    const absolute = join(cwd, rel);
    let content: string;
    try {
      content = await readFile(absolute, "utf-8");
    } catch {
      continue;
    }

    const ext = rel.slice(rel.lastIndexOf("."));
    const isText = TEXT_EXT.includes(ext) || rel.endsWith("SKILL.md");

    if (isText) {
      const { frontmatter, body } = extractFrontmatter(content);
      const summary =
        frontmatter && typeof frontmatter.description === "string"
          ? frontmatter.description
          : summarizeBody(body, 15);
      const previewLines = content.split(/\r?\n/).slice(0, PREVIEW_LINES).join("\n");
      results.push({
        path: rel,
        summary: summary.slice(0, 512),
        frontmatter,
        contentPreview: previewLines,
      });
    } else {
      // Config file: use path and first line as summary
      const firstLine = content.split(/\r?\n/)[0]?.trim() || "";
      results.push({
        path: rel,
        summary: firstLine.slice(0, 120) || rel,
        frontmatter: null,
        contentPreview: content.split(/\r?\n/).slice(0, PREVIEW_LINES).join("\n"),
      });
    }
  }

  return results;
}
