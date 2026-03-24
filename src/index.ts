#!/usr/bin/env node

import { readFile, writeFile } from "fs/promises";
import { resolve } from "path";
import { analyze } from "./analyzer.js";
import { buildEffectiveConcepts } from "./catalog.js";
import { resolveConceptProfile } from "./concept-config.js";
import { scanProject } from "./scanner.js";
import { buildPrescriptionPlan, prescriptionToMarkdown } from "./prescription.js";

const PRESCRIPTION_FILENAME = "cursor-doctor-prescription-plan.md";

type Command = "generate" | "audit" | "read" | "help";

function getOption(args: string[], name: string): string | undefined {
  const key = `--${name}`;
  const idx = args.indexOf(key);
  if (idx === -1) return undefined;
  return args[idx + 1];
}

function hasFlag(args: string[], name: string): boolean {
  return args.includes(`--${name}`);
}

function parseCommand(argv: string[]): Command {
  const candidate = argv[0];
  if (!candidate || candidate.startsWith("-")) return "generate";
  if (candidate === "generate" || candidate === "audit" || candidate === "read" || candidate === "help") {
    return candidate;
  }
  return "help";
}

function printUsage(): void {
  const usage = [
    "cursor-doctor - Project docs/rules/skills audit CLI",
    "",
    "Usage:",
    "  cursor-doctor generate [--project <path>] [--out <filename>]",
    "  cursor-doctor audit [--project <path>] [--json]",
    "  cursor-doctor read --file <path> [--project <path>]",
    "  cursor-doctor help",
    "",
    "Notes:",
    `  - Default command is 'generate' writing '${PRESCRIPTION_FILENAME}' to the project root.`,
    "  - --project defaults to current working directory.",
  ].join("\n");
  process.stdout.write(usage + "\n");
}

async function runGenerate(args: string[]): Promise<void> {
  const root = resolve(getOption(args, "project") || process.cwd());
  const outputFile = getOption(args, "out") || PRESCRIPTION_FILENAME;
  const outPath = resolve(root, outputFile);
  const profileResolution = await resolveConceptProfile(root);
  const concepts = buildEffectiveConcepts(profileResolution.profile);
  const artifacts = await scanProject(root);
  const result = analyze(root, artifacts, concepts);
  const plan = buildPrescriptionPlan(result, concepts);
  const markdown = prescriptionToMarkdown(plan);
  await writeFile(outPath, markdown, "utf-8");
  process.stdout.write(
    `Written prescription plan to ${outPath} (concept profile source: ${profileResolution.source})\n`
  );
}

async function runAudit(args: string[]): Promise<void> {
  const root = resolve(getOption(args, "project") || process.cwd());
  const asJson = hasFlag(args, "json");
  const profileResolution = await resolveConceptProfile(root);
  const concepts = buildEffectiveConcepts(profileResolution.profile);
  const artifacts = await scanProject(root);
  const result = analyze(root, artifacts, concepts);
  const payload = {
    projectPath: result.projectPath,
    auditedAt: result.auditedAt,
    conceptProfileSource: profileResolution.source,
    conceptCount: concepts.length,
    artifacts: result.artifacts.map((a) => ({ path: a.path, summary: a.summary })),
    matches: result.matches,
    gaps: result.gaps,
  };
  if (asJson) {
    process.stdout.write(JSON.stringify(payload, null, 2) + "\n");
    return;
  }
  process.stdout.write(
    [
      `Project: ${payload.projectPath}`,
      `Audited: ${payload.auditedAt}`,
      `Concept profile: ${payload.conceptProfileSource} (${payload.conceptCount} concepts)`,
      `Artifacts: ${payload.artifacts.length}`,
      `Matches: ${payload.matches.length}`,
      `Gaps: ${payload.gaps.length}`,
    ].join("\n") + "\n"
  );
}

async function runRead(args: string[]): Promise<void> {
  const root = resolve(getOption(args, "project") || process.cwd());
  const filePath = getOption(args, "file");
  if (!filePath) {
    throw new Error("Missing required --file <path> for read command.");
  }
  const absolute = filePath.startsWith("/") ? filePath : resolve(root, filePath);
  const content = await readFile(absolute, "utf-8");
  process.stdout.write(content);
  if (!content.endsWith("\n")) process.stdout.write("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const command = parseCommand(argv);
  const commandArgs =
    command === "generate" && (!argv[0] || argv[0].startsWith("-")) ? argv : argv.slice(1);

  switch (command) {
    case "generate":
      await runGenerate(commandArgs);
      break;
    case "audit":
      await runAudit(commandArgs);
      break;
    case "read":
      await runRead(commandArgs);
      break;
    default:
      printUsage();
      break;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
