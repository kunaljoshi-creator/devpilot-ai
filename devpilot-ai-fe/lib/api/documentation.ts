import { API_ENDPOINTS, handleApiResponse } from './config';

export type DocumentationType =
  | 'PRODUCT_OVERVIEW'
  | 'TECHNICAL_ARCHITECTURE'
  | 'API_REFERENCE'
  | 'DEVELOPER_GUIDE'
  | 'COMPREHENSIVE';

export interface GenerateDocumentationRequest {
  projectId?: string;
  prompt?: string;
  type?: DocumentationType;
  options?: {
    includeDiagrams?: boolean;
    includeUseCases?: boolean;
    includeWorkflows?: boolean;
    includeTechStack?: boolean;
    customSections?: string[];
  };
}

export interface UpdateDocumentationRequest {
  productOverview?: string;
  coreFeatures?: any[];
  technicalArchitecture?: string;
  architectureDiagrams?: any[];
  dataModels?: string;
  apiReference?: string;
  workflows?: any[];
  useCases?: any[];
  techStack?: any;
  securityFeatures?: string;
}

export interface Documentation {
  id: string;
  projectId: string;
  type: string;
  productOverview?: string;
  coreFeatures?: any[];
  technicalArchitecture?: string;
  architectureDiagrams?: any[];
  dataModels?: string;
  apiReference?: string;
  workflows?: any[];
  useCases?: any[];
  techStack?: any;
  securityFeatures?: string;
  generatedFrom: string[];
  wordCount: number;
  diagramCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

/**
 * Get authentication token from localStorage
 */
function getAuthToken(): string | null {
  if (typeof window === 'undefined') return null;
  // Use the same token key as auth.ts
  return localStorage.getItem('devpilot_auth_token');
}

/**
 * Generate documentation for a project
 */
export async function generateDocumentation(
  request: GenerateDocumentationRequest
): Promise<Documentation> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(API_ENDPOINTS.DOCUMENTATION.GENERATE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(request),
  });

  const result = await handleApiResponse<ApiResponse<Documentation>>(response);
  return result.data;
}

/**
 * Get documentation by project ID
 */
export async function getDocumentation(
  projectId: string
): Promise<Documentation> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(API_ENDPOINTS.DOCUMENTATION.GET(projectId), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  const result = await handleApiResponse<ApiResponse<Documentation>>(response);
  return result.data;
}

/**
 * Update documentation
 */
export async function updateDocumentation(
  id: string,
  updates: UpdateDocumentationRequest
): Promise<Documentation> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(API_ENDPOINTS.DOCUMENTATION.UPDATE(id), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(updates),
  });

  const result = await handleApiResponse<ApiResponse<Documentation>>(response);
  return result.data;
}

/**
 * Delete documentation
 */
export async function deleteDocumentation(id: string): Promise<void> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const response = await fetch(API_ENDPOINTS.DOCUMENTATION.DELETE(id), {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: {
        code: 'UNKNOWN_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    }));
    throw new Error(error?.error?.message || 'Failed to delete documentation');
  }
}

/**
 * Export documentation
 */
export async function exportDocumentation(
  id: string,
  format: 'markdown' | 'html' | 'pdf' = 'markdown'
): Promise<Blob> {
  const token = getAuthToken();
  if (!token) {
    throw new Error('Authentication required');
  }

  const url = new URL(API_ENDPOINTS.DOCUMENTATION.EXPORT(id));
  url.searchParams.set('format', format);

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: {
        code: 'UNKNOWN_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    }));
    throw new Error(error?.error?.message || 'Failed to export documentation');
  }

  return response.blob();
}
