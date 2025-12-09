import { API_ENDPOINTS, handleApiResponse } from './config';

export interface ProjectSaveRequest {
  name: string;
  description?: string;
  prompt?: string;
  architectureResult?: any;
  repoAnalysisResult?: any;
  ragIndexId?: string;
  metadata?: Record<string, any>;
}

export interface Project {
  id: string;
  name: string;
  description?: string;
  prompt?: string;
  architectureResult?: any;
  repoAnalysisResult?: any;
  ragIndexId?: string;
  metadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectListResponse {
  projects: Project[];
  total: number;
  page: number;
  limit: number;
}

/**
 * Save a project
 */
export async function saveProject(
  request: ProjectSaveRequest
): Promise<Project> {
  const response = await fetch(API_ENDPOINTS.PROJECTS.SAVE, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  return handleApiResponse<Project>(response);
}

/**
 * List all projects
 */
export async function listProjects(
  page: number = 1,
  limit: number = 20
): Promise<ProjectListResponse> {
  const url = new URL(API_ENDPOINTS.PROJECTS.LIST);
  url.searchParams.set('page', page.toString());
  url.searchParams.set('limit', limit.toString());

  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return handleApiResponse<ProjectListResponse>(response);
}

/**
 * Get a project by ID
 */
export async function getProject(id: string): Promise<Project> {
  const response = await fetch(API_ENDPOINTS.PROJECTS.GET(id), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  return handleApiResponse<Project>(response);
}

/**
 * Update a project
 */
export async function updateProject(
  id: string,
  updates: Partial<ProjectSaveRequest>
): Promise<Project> {
  const response = await fetch(API_ENDPOINTS.PROJECTS.UPDATE(id), {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(updates),
  });

  return handleApiResponse<Project>(response);
}

/**
 * Delete a project
 */
export async function deleteProject(id: string): Promise<void> {
  const response = await fetch(API_ENDPOINTS.PROJECTS.DELETE(id), {
    method: 'DELETE',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({
      error: {
        code: 'UNKNOWN_ERROR',
        message: `HTTP ${response.status}: ${response.statusText}`,
      },
    }));
    throw new Error(error.error.message || 'Failed to delete project');
  }
}

