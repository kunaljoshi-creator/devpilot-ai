import { cloneGitRepo, cleanupRepo } from "../utils/cloneRepo";
import { readAllFiles } from "../utils/readFiles";
import { generateText, generateJSON } from "./llm.service";
import {
  RepoAnalyzeRequest,
  RepoAnalyzeResponse,
  RepoTree,
  FileSummary,
  DetectedIssue,
  Suggestion,
  Directory,
} from "../interfaces";
import { logger } from "../utils/logger";
import * as path from "path";
import { GITHUB_TOKEN } from "../config";

const ANALYSIS_SYSTEM_INSTRUCTION = `You are an expert code reviewer and static analysis tool. 
Analyze code for bugs, code smells, security issues, performance problems, and TODOs. 
Provide actionable, specific feedback.`;

/**
 * Analyze a GitHub repository
 */
export async function analyzeRepository(
  request: RepoAnalyzeRequest
): Promise<RepoAnalyzeResponse> {
  let repoPath: string | null = null;

  try {
    logger.info({ repoUrl: request.repoUrl }, "Starting repository analysis");

    // Clone repository
    repoPath = await cloneGitRepo(
      request.repoUrl,
      request.githubToken || GITHUB_TOKEN,
      request.branch
    );

    // Read all files
    const files = await readAllFiles(repoPath);

    logger.info({ fileCount: files.length }, "Files read, starting analysis");

    // Generate analysis in parallel
    const [fileSummaries, detectedIssues, suggestions, readmeAutoGen] =
      await Promise.all([
        generateFileSummaries(files),
        detectIssues(files),
        generateSuggestions(files),
        generateREADME(files, request.repoUrl),
      ]);

    // Build repo tree
    const repoTree = buildRepoTree(files, path.basename(repoPath));

    const response: RepoAnalyzeResponse = {
      repoTree,
      fileSummaries,
      detectedIssues,
      suggestions,
      readmeAutoGen,
    };

    logger.info({ analysisComplete: true }, "Repository analysis complete");

    return response;
  } catch (error: any) {
    logger.error({ error }, "Repository analysis failed");
    throw new Error(`Repository analysis failed: ${error.message}`);
  } finally {
    // Cleanup cloned repository
    if (repoPath) {
      await cleanupRepo(repoPath).catch((err) => {
        logger.warn({ error: err, repoPath }, "Failed to cleanup repo");
      });
    }
  }
}

async function generateFileSummaries(
  files: Array<{
    path: string;
    content: string;
    language: string;
    lines: number;
  }>
): Promise<FileSummary[]> {
  const summaries: FileSummary[] = [];

  // Process files in batches to avoid overwhelming the API
  const batchSize = 10;
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);
    const batchSummaries = await Promise.all(
      batch.map(async (file) => {
        try {
          const prompt = `Analyze this ${
            file.language
          } file and provide a brief summary (2-3 sentences):

File: ${file.path}
Lines: ${file.lines}

\`\`\`${file.language}
${file.content.substring(0, 2000)}${file.content.length > 2000 ? "..." : ""}
\`\`\`

Provide only a concise summary of what this file does.`;

          const summary = await generateText(
            prompt,
            ANALYSIS_SYSTEM_INSTRUCTION,
            0.5
          );

          return {
            path: file.path,
            summary: summary.trim(),
            language: file.language,
            linesOfCode: file.lines,
          };
        } catch (error) {
          logger.warn({ error, file: file.path }, "Failed to summarize file");
          return {
            path: file.path,
            summary: "Analysis failed",
            language: file.language,
            linesOfCode: file.lines,
          };
        }
      })
    );

    summaries.push(...batchSummaries);
  }

  return summaries;
}

async function detectIssues(
  files: Array<{
    path: string;
    content: string;
    language: string;
    lines: number;
  }>
): Promise<DetectedIssue[]> {
  const allIssues: DetectedIssue[] = [];

  // Analyze files in batches
  const batchSize = 5;
  for (let i = 0; i < files.length; i += batchSize) {
    const batch = files.slice(i, i + batchSize);

    const batchIssues = await Promise.all(
      batch.map(async (file) => {
        try {
          const prompt = `Analyze this ${file.language} code for bugs, code smells, security issues, performance problems, and TODOs:

\`\`\`${file.language}
${file.content}
\`\`\`

Return JSON array of issues with this structure:
[
  {
    "line": 42,
    "severity": "error" | "warning" | "info",
    "type": "bug" | "code-smell" | "security" | "performance" | "todo",
    "message": "description",
    "suggestion": "how to fix"
  }
]`;

          const issues = await generateJSON<DetectedIssue[]>(prompt, {
            type: "array",
            items: {
              type: "object",
              properties: {
                line: { type: "number" },
                severity: { type: "string" },
                type: { type: "string" },
                message: { type: "string" },
                suggestion: { type: "string" },
              },
            },
          });

          return issues.map((issue) => ({
            ...issue,
            file: file.path,
          }));
        } catch (error) {
          logger.warn({ error, file: file.path }, "Failed to detect issues");
          return [];
        }
      })
    );

    allIssues.push(...batchIssues.flat());
  }

  return allIssues;
}

async function generateSuggestions(
  files: Array<{
    path: string;
    content: string;
    language: string;
    lines: number;
  }>
): Promise<Suggestion[]> {
  try {
    if (!files || files.length === 0) {
      logger.warn("No files provided for suggestions generation");
      return [];
    }

    const fileList = files
      .slice(0, 50) // Limit to first 50 files for performance
      .map((f) => `${f.path} (${f.language}, ${f.lines} lines)`)
      .join("\n");

    const prompt = `Based on this codebase structure, provide high-level refactoring and optimization suggestions:

Files:
${fileList}

CRITICAL: You MUST return a valid JSON array. Do not include any markdown code blocks, explanations, or text outside the JSON.

Return JSON array of suggestions with this EXACT structure:
[
  {
    "file": "src/file.ts",
    "type": "refactor",
    "message": "Consider extracting this logic into a separate utility function for better reusability",
    "priority": "high"
  },
  {
    "file": "general",
    "type": "optimize",
    "message": "Add caching layer to improve performance",
    "priority": "medium"
  }
]

Types can be: "refactor", "optimize", "security", "best-practice", "architecture"
Priorities can be: "high", "medium", "low"
File can be a specific file path or "general" for codebase-wide suggestions

Generate at least 5-10 actionable suggestions. Return ONLY the JSON array.`;

    const schema = {
      type: "array",
      items: {
        type: "object",
        properties: {
          file: { type: "string" },
          type: {
            type: "string",
            enum: [
              "refactor",
              "optimize",
              "security",
              "best-practice",
              "architecture",
            ],
          },
          message: { type: "string" },
          priority: {
            type: "string",
            enum: ["high", "medium", "low"],
          },
        },
        required: ["file", "type", "message", "priority"],
      },
    };

    const suggestions = await generateJSON<Suggestion[]>(
      prompt,
      schema,
      ANALYSIS_SYSTEM_INSTRUCTION
    );

    // Validate and clean suggestions
    if (!Array.isArray(suggestions)) {
      logger.warn("Suggestions result is not an array, returning empty array");
      return [];
    }

    const validSuggestions = suggestions
      .filter(
        (s: any) =>
          s &&
          typeof s === "object" &&
          s.type &&
          s.message &&
          s.priority &&
          typeof s.message === "string" &&
          s.message.trim().length > 0
      )
      .map((s: any) => ({
        file: s.file || "general",
        type: s.type || "best-practice",
        message: s.message.trim(),
        priority: s.priority || ("medium" as "high" | "medium" | "low"),
      }));

    logger.info({ count: validSuggestions.length }, "Generated suggestions");

    // If no valid suggestions, return some default ones
    if (validSuggestions.length === 0) {
      logger.warn(
        "No valid suggestions generated, returning default suggestions"
      );
      return [
        {
          file: "general",
          type: "best-practice",
          message:
            "Consider adding comprehensive error handling throughout the codebase",
          priority: "high" as const,
        },
        {
          file: "general",
          type: "refactor",
          message:
            "Review code structure for potential improvements and modularity",
          priority: "medium" as const,
        },
      ];
    }

    return validSuggestions;
  } catch (error: any) {
    logger.error({ error: error.message }, "Failed to generate suggestions");
    // Return default suggestions instead of empty array
    return [
      {
        file: "general",
        type: "best-practice",
        message:
          "Consider adding comprehensive error handling throughout the codebase",
        priority: "high" as const,
      },
      {
        file: "general",
        type: "refactor",
        message:
          "Review code structure for potential improvements and modularity",
        priority: "medium" as const,
      },
    ];
  }
}

async function generateREADME(
  files: Array<{
    path: string;
    content: string;
    language: string;
    lines: number;
  }>,
  repoUrl: string
): Promise<string> {
  try {
    const languages = [...new Set(files.map((f) => f.language))];
    const totalLines = files.reduce((sum, f) => sum + f.lines, 0);
    const keyFiles = files
      .filter((f) =>
        [
          "package.json",
          "README.md",
          "main.ts",
          "index.ts",
          "app.py",
          "main.go",
        ].some((name) => f.path.includes(name))
      )
      .slice(0, 10)
      .map((f) => f.path)
      .join(", ");

    const prompt = `Generate a comprehensive README.md for this repository:

Repository URL: ${repoUrl}
Languages: ${languages.join(", ")}
Total Lines of Code: ${totalLines}
Key Files: ${keyFiles}

Include:
- Project description
- Features
- Installation instructions
- Usage examples
- Technology stack
- Project structure overview
- Contributing guidelines

Generate markdown only, no code blocks.`;

    return await generateText(prompt, ANALYSIS_SYSTEM_INSTRUCTION, 0.7);
  } catch (error) {
    logger.warn({ error }, "Failed to generate README");
    return "# README\n\nAuto-generation failed.";
  }
}

function buildRepoTree(
  files: Array<{ path: string }>,
  rootName: string
): RepoTree {
  const structure: Directory = {
    name: rootName,
    path: "",
    children: [],
  };

  const pathMap = new Map<string, Directory>();

  for (const file of files) {
    const parts = file.path.split(path.sep);
    let currentPath = "";
    let currentDir = structure;

    for (let i = 0; i < parts.length - 1; i++) {
      const part = parts[i];
      currentPath = currentPath ? `${currentPath}/${part}` : part;

      if (!pathMap.has(currentPath)) {
        const newDir: Directory = {
          name: part,
          path: currentPath,
          children: [],
        };
        pathMap.set(currentPath, newDir);
        currentDir.children = currentDir.children || [];
        currentDir.children.push(newDir);
      }

      currentDir = pathMap.get(currentPath)!;
    }

    // Add file
    currentDir.children = currentDir.children || [];
    currentDir.children.push({
      name: parts[parts.length - 1],
      path: file.path,
      type: path.extname(file.path),
    });
  }

  return {
    root: rootName,
    structure,
  };
}
