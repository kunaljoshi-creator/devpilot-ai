// API Configuration
export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";

export const API_ENDPOINTS = {
  ARCHITECTURE: {
    GENERATE: `${API_BASE_URL}/api/architecture/generate`,
    STREAM: `${API_BASE_URL}/api/architecture/enhanced`,
    ENHANCED: `${API_BASE_URL}/api/architecture/enhanced`,
  },
  REPO: {
    ANALYZE: `${API_BASE_URL}/api/repo/analyze`,
  },
  RAG: {
    INDEX: `${API_BASE_URL}/api/rag/index`,
    QUERY: `${API_BASE_URL}/api/rag/query`,
    STREAM: `${API_BASE_URL}/api/rag/stream`,
    COMMITS: `${API_BASE_URL}/api/rag/commits`,
    COMMENTS: `${API_BASE_URL}/api/rag/comments`,
  },
  PROJECTS: {
    SAVE: `${API_BASE_URL}/api/projects/save`,
    LIST: `${API_BASE_URL}/api/projects/list`,
    GET: (id: string) => `${API_BASE_URL}/api/projects/${id}`,
    UPDATE: (id: string) => `${API_BASE_URL}/api/projects/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/api/projects/${id}`,
  },
  CONVERSATIONS: {
    BASE: `${API_BASE_URL}/api/conversations`,
    CREATE: `${API_BASE_URL}/api/conversations`,
    LIST: `${API_BASE_URL}/api/conversations`,
    SEARCH: `${API_BASE_URL}/api/conversations/search`,
    GET: (id: string) => `${API_BASE_URL}/api/conversations/${id}`,
    UPDATE: (id: string) => `${API_BASE_URL}/api/conversations/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/api/conversations/${id}`,
    ADD_MESSAGE: (id: string) =>
      `${API_BASE_URL}/api/conversations/${id}/messages`,
  },
  DOCUMENTATION: {
    GENERATE: `${API_BASE_URL}/api/documentation/generate`,
    GET: (projectId: string) =>
      `${API_BASE_URL}/api/documentation/${projectId}`,
    UPDATE: (id: string) => `${API_BASE_URL}/api/documentation/${id}`,
    DELETE: (id: string) => `${API_BASE_URL}/api/documentation/${id}`,
    EXPORT: (id: string) => `${API_BASE_URL}/api/documentation/${id}/export`,
  },
};

// API Error Types
export interface ApiError {
  error: {
    code: string;
    message: string;
    details?: any;
  };
}

// Helper function to handle API responses
export async function handleApiResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    const error: ApiError = await response.json().catch(() => ({
      error: {
        code: "UNKNOWN_ERROR",
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    }));
    throw new Error(error?.error?.message || "An error occurred");
  }
  return response.json();
}
