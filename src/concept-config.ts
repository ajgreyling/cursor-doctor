import { readFile } from "fs/promises";
import { resolve } from "path";
import { parse as parseYaml } from "yaml";
import type { Concept, ConceptProfile, ConceptProfileResolution } from "./types.js";

const PROFILE_FILE = ".cursor/cursor-doctor.concepts.yaml";

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseConcept(value: unknown): Concept | null {
  if (!isObject(value)) return null;
  const {
    id,
    name,
    tier,
    intent,
    filePatterns,
    contentSignals,
    completenessChecks,
    generationPrompt,
  } = value;
  const isTier =
    tier === "final" ||
    tier === 1 ||
    tier === 2 ||
    tier === 3 ||
    tier === 4 ||
    tier === 5 ||
    tier === 6;
  if (
    typeof id !== "string" ||
    typeof name !== "string" ||
    !isTier ||
    typeof intent !== "string" ||
    !isStringArray(filePatterns) ||
    !isStringArray(contentSignals) ||
    !isStringArray(completenessChecks) ||
    typeof generationPrompt !== "string"
  ) {
    return null;
  }
  return {
    id,
    name,
    tier,
    intent,
    filePatterns,
    contentSignals,
    completenessChecks,
    generationPrompt,
  };
}

function parseConceptProfile(value: unknown): ConceptProfile | null {
  if (!isObject(value)) return null;

  const includeDefaultCatalog =
    typeof value.includeDefaultCatalog === "boolean" ? value.includeDefaultCatalog : undefined;
  const conceptsRaw = value.concepts;
  const concepts: Concept[] = [];
  if (conceptsRaw !== undefined) {
    if (!Array.isArray(conceptsRaw)) return null;
    for (const item of conceptsRaw) {
      const concept = parseConcept(item);
      if (!concept) return null;
      concepts.push(concept);
    }
  }

  return {
    includeDefaultCatalog,
    concepts: concepts.length > 0 ? concepts : undefined,
  };
}

async function loadPackageJsonProfile(projectPath: string): Promise<ConceptProfile | null> {
  const packageJsonPath = resolve(projectPath, "package.json");
  let raw: string;
  try {
    raw = await readFile(packageJsonPath, "utf-8");
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObject(parsed) || !("cursorDoctor" in parsed)) return null;
  return parseConceptProfile(parsed.cursorDoctor);
}

async function loadYamlProfile(projectPath: string): Promise<ConceptProfile | null> {
  const yamlPath = resolve(projectPath, PROFILE_FILE);
  let raw: string;
  try {
    raw = await readFile(yamlPath, "utf-8");
  } catch {
    return null;
  }
  let parsed: unknown;
  try {
    parsed = parseYaml(raw);
  } catch {
    return null;
  }
  return parseConceptProfile(parsed);
}

/**
 * Resolve concept profile in precedence order:
 * 1) package.json cursorDoctor field
 * 2) .cursor/cursor-doctor.concepts.yaml
 * 3) default empty profile
 */
export async function resolveConceptProfile(projectPath: string): Promise<ConceptProfileResolution> {
  const packageProfile = await loadPackageJsonProfile(projectPath);
  if (packageProfile) {
    return {
      source: "package-json",
      profile: packageProfile,
    };
  }

  const yamlProfile = await loadYamlProfile(projectPath);
  if (yamlProfile) {
    return {
      source: "yaml-file",
      profile: yamlProfile,
    };
  }

  return {
    source: "default",
    profile: {},
  };
}

