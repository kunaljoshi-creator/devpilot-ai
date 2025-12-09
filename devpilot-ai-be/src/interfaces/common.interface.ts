// COMMON/UTILITY INTERFACES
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

export interface ApiError {
  code: string;
  message: string;
  details?: any;
}
