// Request/Response Types
export interface ArchitectureRequest {
  prompt: string;
}

export interface ArchitectureResponse {
  systemArchitecture: string;
  apiRoutes: ApiRoute[];
  databaseSchema: DatabaseSchema;
  mermaidDiagrams: MermaidDiagram[];
  fileStructure: FileStructure;
  backendCode: BackendCodeTemplate[];
}

export interface ApiRoute {
  method: string;
  path: string;
  description: string;
  requestBody?: any;
  responseBody?: any;
}

export interface DatabaseSchema {
  tables: Table[];
  relationships: Relationship[];
}

export interface Table {
  name: string;
  columns: Column[];
  indexes?: Index[];
}

export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  primaryKey?: boolean;
  foreignKey?: ForeignKey;
}

export interface ForeignKey {
  table: string;
  column: string;
}

export interface Index {
  name: string;
  columns: string[];
  unique?: boolean;
}

export interface Relationship {
  from: string;
  to: string;
  type: 'one-to-one' | 'one-to-many' | 'many-to-many';
}

export interface MermaidDiagram {
  type: 'flowchart' | 'er' | 'sequence' | 'class';
  content: string;
  title: string;
}

export interface FileStructure {
  root: string;
  directories: Directory[];
  files: FileItem[];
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

export interface BackendCodeTemplate {
  filePath: string;
  language: string;
  content: string;
  description: string;
}

// Repo Analyzer Types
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

// RAG Types
export interface RAGIndexRequest {
  repoPath?: string;
  folderPath?: string;
  files?: string[];
  githubToken?: string;
  branch?: string;
  chunkSize?: number;
  chunkOverlap?: number;
}

export interface RAGIndexResponse {
  success: boolean;
  chunksIndexed: number;
  filesProcessed: number;
  indexId: string;
}

export interface RAGQueryRequest {
  question: string;
  indexId?: string;
  maxResults?: number;
}

export interface RAGQueryResponse {
  answer: string;
  chunks: RAGChunk[];
  filePaths: string[];
  lineRanges: LineRange[];
  confidence: number;
}

// GitHub Commit/Comment Types
export interface GitHubCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
  url: string;
  filesChanged?: number;
  additions?: number;
  deletions?: number;
}

export interface GitHubComment {
  id: number;
  type: 'pr' | 'issue';
  title: string;
  body: string;
  author: string;
  date: string;
  url: string;
  comments: Array<{
    body: string;
    author: string;
    date: string;
  }>;
}

export interface CommitsSummaryRequest {
  repoUrl: string;
  githubToken?: string;
  branch?: string;
  perPage?: number;
  since?: string;
  generateSummary?: boolean;
}

export interface CommitsSummaryResponse {
  commits: GitHubCommit[];
  summary?: string;
  totalCommits: number;
}

export interface CommentsSummaryRequest {
  repoUrl: string;
  githubToken?: string;
  type?: 'pr' | 'issue' | 'both';
  perPage?: number;
  state?: 'open' | 'closed' | 'all';
  generateSummary?: boolean;
}

export interface CommentsSummaryResponse {
  comments: GitHubComment[];
  summary?: string;
  totalItems: number;
}

export interface RAGChunk {
  content: string;
  filePath: string;
  startLine: number;
  endLine: number;
  score: number;
}

export interface LineRange {
  file: string;
  start: number;
  end: number;
}

// Project Types
export interface ProjectSaveRequest {
  name: string;
  description?: string;
  prompt?: string;
  architectureResult?: ArchitectureResponse;
  repoAnalysisResult?: RepoAnalyzeResponse;
  ragIndexId?: string;
  metadata?: Record<string, any>;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  prompt?: string;
  architectureResult?: ArchitectureResponse;
  repoAnalysisResult?: RepoAnalyzeResponse;
  ragIndexId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  page: number;
  limit: number;
}

// Utility Types
export interface Chunk {
  content: string;
  filePath: string;
  startLine: number;
  endLine: number;
  tokenCount: number;
}

export interface Embedding {
  vector: number[];
  metadata: {
    filePath: string;
    startLine: number;
    endLine: number;
    content: string;
  };
}

// Error Types
export interface ApiError {
  code: string;
  message: string;
  details?: any;
}

