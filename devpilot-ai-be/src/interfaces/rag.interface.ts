// RAG INTERFACES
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
