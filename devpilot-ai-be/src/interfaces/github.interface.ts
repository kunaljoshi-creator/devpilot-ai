// GITHUB INTERFACES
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
  type: "pr" | "issue";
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
  type?: "pr" | "issue" | "both";
  perPage?: number;
  state?: "open" | "closed" | "all";
  generateSummary?: boolean;
}

export interface CommentsSummaryResponse {
  comments: GitHubComment[];
  summary?: string;
  totalItems: number;
}
