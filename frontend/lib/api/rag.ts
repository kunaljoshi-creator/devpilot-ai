import { API_ENDPOINTS, handleApiResponse } from './config';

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

/**
 * Index codebase for RAG
 */
export async function indexRAG(
  request: RAGIndexRequest
): Promise<RAGIndexResponse> {
  const response = await fetch(API_ENDPOINTS.RAG.INDEX, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<RAGIndexResponse>(response);
}

/**
 * Query RAG index
 */
export async function queryRAG(
  request: RAGQueryRequest
): Promise<RAGQueryResponse> {
  const response = await fetch(API_ENDPOINTS.RAG.QUERY, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<RAGQueryResponse>(response);
}

export type RAGStreamEventType = 
  | 'chunks'
  | 'answer'
  | 'error'
  | 'complete'
  | 'connected'
  | 'closed';

export interface RAGStreamEvent {
  type: RAGStreamEventType;
  data?: any;
  message?: string;
}

export interface RAGStreamingCallbacks {
  onChunks?: (chunks: RAGChunk[]) => void;
  onAnswer?: (answer: string) => void;
  onError?: (message: string) => void;
  onComplete?: (response: RAGQueryResponse) => void;
}

/**
 * Stream RAG query using Server-Sent Events
 */
export async function streamRAGQuery(
  request: RAGQueryRequest,
  callbacks: RAGStreamingCallbacks
): Promise<void> {
  let fullAnswer = '';
  let chunks: RAGChunk[] = [];

  try {
    const response = await fetch(API_ENDPOINTS.RAG.STREAM, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(request),
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: {
          message: `HTTP ${response.status}: ${response.statusText}`,
        },
      }));
      throw new Error(error.error?.message || 'Failed to start streaming');
    }

    if (!response.body) {
      throw new Error('Response body is null');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (line.startsWith('data: ')) {
          try {
            const event: RAGStreamEvent = JSON.parse(line.slice(6));

            switch (event.type) {
              case 'connected':
                // Connection established
                break;

              case 'chunks':
                chunks = event.data || [];
                callbacks.onChunks?.(chunks);
                break;

              case 'answer':
                fullAnswer = event.data || '';
                callbacks.onAnswer?.(fullAnswer);
                break;

              case 'error':
                callbacks.onError?.(event.message || 'Unknown error');
                throw new Error(event.message || 'Unknown error');

              case 'complete':
                const completeResponse: RAGQueryResponse = {
                  answer: event.data?.answer || fullAnswer,
                  chunks: event.data?.chunks || chunks,
                  filePaths: Array.from(new Set(chunks.map((c) => c.filePath))),
                  lineRanges: chunks.map((c) => ({
                    file: c.filePath,
                    start: c.startLine,
                    end: c.endLine,
                  })),
                  confidence: chunks.length > 0
                    ? chunks.reduce((sum, c) => sum + (c.score || 0), 0) / chunks.length
                    : 0,
                };
                callbacks.onComplete?.(completeResponse);
                break;

              case 'closed':
                // Stream closed
                break;
            }
          } catch (parseError) {
            console.error('Failed to parse SSE event:', parseError, line);
          }
        }
      }
    }
  } catch (error: any) {
    callbacks.onError?.(error.message || 'Streaming failed');
    throw error;
  }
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

/**
 * Get commits summary from GitHub repository
 */
export async function getCommitsSummary(
  request: CommitsSummaryRequest
): Promise<CommitsSummaryResponse> {
  const response = await fetch(API_ENDPOINTS.RAG.COMMITS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<CommitsSummaryResponse>(response);
}

/**
 * Get comments summary from GitHub repository
 */
export async function getCommentsSummary(
  request: CommentsSummaryRequest
): Promise<CommentsSummaryResponse> {
  const response = await fetch(API_ENDPOINTS.RAG.COMMENTS, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<CommentsSummaryResponse>(response);
}

