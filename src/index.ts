#!/usr/bin/env node

import { readFile, writeFile } from "fs/promises";
import { resolve } from "path";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { analyze } from "./analyzer.js";
import { scanProject } from "./scanner.js";
import { buildPrescriptionPlan, prescriptionToMarkdown } from "./prescription.js";

const PRESCRIPTION_FILENAME = "cursor-doctor-prescription-plan.md";

const server = new McpServer({
  name: "cursor-doctor",
  version: "1.0.0",
});

server.registerTool(
  "audit_project",
  {
    description:
      "Scans a project for documentation, rules, and skills artifacts; returns file paths and summaries for semantic matching, plus gaps (missing concepts).",
    inputSchema: {
      projectPath: z.string().optional().describe("Project root path; defaults to current working directory"),
    },
  },
  async ({ projectPath }) => {
    const root = resolve(projectPath || process.cwd());
    const artifacts = await scanProject(root);
    const result = analyze(root, artifacts);
    return {
      content: [
        {
          type: "text" as const,
          text: JSON.stringify(
            {
              projectPath: result.projectPath,
              auditedAt: result.auditedAt,
              artifacts: result.artifacts.map((a) => ({ path: a.path, summary: a.summary })),
              matches: result.matches,
              gaps: result.gaps,
            },
            null,
            2
          ),
        },
      ],
    };
  }
);

server.registerTool(
  "read_document",
  {
    description: "Returns the full markdown (or text) content of a file for inspection. Use the path returned in the audit summary.",
    inputSchema: {
      filePath: z.string().describe("Absolute or relative path to the document (e.g. from audit_project results)"),
    },
  },
  async ({ filePath }) => {
    const absolute = filePath.startsWith("/") ? filePath : resolve(process.cwd(), filePath);
    const content = await readFile(absolute, "utf-8");
    return {
      content: [{ type: "text" as const, text: content }],
    };
  }
);

server.registerTool(
  "generate_prescription",
  {
    description:
      "Runs an audit on the project, then writes cursor-doctor-prescription-plan.md to the project root with frontmatter todos (missing/incomplete concepts and always-final artifact-sync). Returns the prescription markdown.",
    inputSchema: {
      projectPath: z.string().optional().describe("Project root path; defaults to current working directory"),
    },
  },
  async ({ projectPath }) => {
    const root = resolve(projectPath || process.cwd());
    const artifacts = await scanProject(root);
    const result = analyze(root, artifacts);
    const plan = buildPrescriptionPlan(result);
    const markdown = prescriptionToMarkdown(plan);
    const outPath = resolve(root, PRESCRIPTION_FILENAME);
    await writeFile(outPath, markdown, "utf-8");
    return {
      content: [
        { type: "text" as const, text: `Written to ${outPath}\n\n` + markdown },
      ],
    };
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
