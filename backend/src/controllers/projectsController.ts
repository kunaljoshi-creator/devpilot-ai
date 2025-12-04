import { Request, Response, NextFunction } from 'express';
import {
  saveProject,
  getProject,
  listProjects,
  updateProject,
  deleteProject,
} from '../db/projectStore';
import { ProjectSaveRequest } from '../types';
import { logger } from '../utils/logger';
import { AppError } from '../middleware/errorHandler';

export async function saveProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const request: ProjectSaveRequest = req.body;

    if (!request.name || request.name.trim().length === 0) {
      throw new AppError('Project name is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ name: request.name }, 'Save project request');

    const project = await saveProject(request);

    res.status(201).json(project);
  } catch (error) {
    next(error);
  }
}

export async function getProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    if (!id) {
      throw new AppError('Project ID is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ projectId: id }, 'Get project request');

    const project = await getProject(id);

    if (!project) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
}

export async function listProjectsHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    logger.info({ page, limit }, 'List projects request');

    const result = await listProjects(page, limit);

    res.status(200).json({
      projects: result.projects,
      total: result.total,
      page,
      limit,
    });
  } catch (error) {
    next(error);
  }
}

export async function updateProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;
    const updates: Partial<ProjectSaveRequest> = req.body;

    if (!id) {
      throw new AppError('Project ID is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ projectId: id }, 'Update project request');

    const project = await updateProject(id, updates);

    if (!project) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }

    res.status(200).json(project);
  } catch (error) {
    next(error);
  }
}

export async function deleteProjectHandler(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { id } = req.params;

    if (!id) {
      throw new AppError('Project ID is required', 400, 'VALIDATION_ERROR');
    }

    logger.info({ projectId: id }, 'Delete project request');

    const deleted = await deleteProject(id);

    if (!deleted) {
      throw new AppError('Project not found', 404, 'NOT_FOUND');
    }

    res.status(200).json({ message: 'Project deleted successfully' });
  } catch (error) {
    next(error);
  }
}

