import { API_ENDPOINTS, handleApiResponse } from './config';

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

export interface Directory {
  name: string;
  path: string;
  children?: (Directory | FileItem)[];
}

export interface FileItem {
  name: string;
  path: string;
  type: string;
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
  severity: 'error' | 'warning' | 'info';
  type: 'bug' | 'code-smell' | 'security' | 'performance' | 'todo';
  message: string;
  suggestion?: string;
}

export interface Suggestion {
  file: string;
  type: 'refactor' | 'optimize' | 'security' | 'best-practice';
  message: string;
  priority: 'high' | 'medium' | 'low';
}

/**
 * Analyze a GitHub repository
 */
export async function analyzeRepository(
  request: RepoAnalyzeRequest
): Promise<RepoAnalyzeResponse> {
  const response = await fetch(API_ENDPOINTS.REPO.ANALYZE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<RepoAnalyzeResponse>(response);
}

