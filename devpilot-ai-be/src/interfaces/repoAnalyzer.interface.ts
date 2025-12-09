import { Directory } from "./architecture.interface";

// REPO ANALYZER INTERFACES
export interface RepoAnalyzeRequest {
  repoUrl: string;
  githubToken?: string;
  branch?: string;
}

export interface RepoAnalyzeResponse {
  repoTree: RepoTree;
  fileSummaries: FileSummary[];
  detectedIssues: DetectedIssue[];
  suggestions: Suggestion[];
  readmeAutoGen: string;
}

export interface RepoTree {
  root: string;
  structure: Directory;
}

export interface FileSummary {
  path: string;
  summary: string;
  language: string;
  linesOfCode: number;
  complexity?: number;
}

export interface DetectedIssue {
  file: string;
  line: number;
  severity: "error" | "warning" | "info";
  type: "bug" | "code-smell" | "security" | "performance" | "todo";
  message: string;
  suggestion?: string;
}

export interface Suggestion {
  file: string;
  type: "refactor" | "optimize" | "security" | "best-practice";
  message: string;
  priority: "high" | "medium" | "low";
}
