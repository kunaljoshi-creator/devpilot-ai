import { Router } from 'express';
import {
  saveProjectHandler,
  getProjectHandler,
  listProjectsHandler,
  updateProjectHandler,
  deleteProjectHandler,
} from '../controllers/projectsController';
import { validateBody, validateParams, validateQuery } from '../middleware/validator';
import { z } from 'zod';
import { generalRateLimiter } from '../middleware/rateLimiter';

const router = Router();

const projectSaveSchema = z.object({
  name: z.string().min(1, 'Project name is required'),
  description: z.string().optional(),
  prompt: z.string().optional(),
  architectureResult: z.any().optional(),
  repoAnalysisResult: z.any().optional(),
  ragIndexId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

const projectUpdateSchema = projectSaveSchema.partial();

const projectIdSchema = z.object({
  id: z.string().uuid('Invalid project ID'),
});

const listProjectsQuerySchema = z.object({
  page: z.string().regex(/^\d+$/).transform(Number).optional(),
  limit: z.string().regex(/^\d+$/).transform(Number).optional(),
});

/**
 * @swagger
 * /api/projects/save:
 *   post:
 *     summary: Save a project
 *     tags: [Projects]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectSaveRequest'
 *     responses:
 *       201:
 *         description: Project saved successfully
 *       400:
 *         description: Validation error
 *       500:
 *         description: Internal server error
 */
router.post(
  '/save',
  generalRateLimiter,
  validateBody(projectSaveSchema),
  saveProjectHandler
);

/**
 * @swagger
 * /api/projects/list:
 *   get:
 *     summary: List all projects
 *     tags: [Projects]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 20
 *     responses:
 *       200:
 *         description: Projects retrieved successfully
 *       500:
 *         description: Internal server error
 */
router.get(
  '/list',
  generalRateLimiter,
  validateQuery(listProjectsQuerySchema),
  listProjectsHandler
);

/**
 * @swagger
 * /api/projects/{id}:
 *   get:
 *     summary: Get a project by ID
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project retrieved successfully
 *       404:
 *         description: Project not found
 *   put:
 *     summary: Update a project
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ProjectSaveRequest'
 *     responses:
 *       200:
 *         description: Project updated successfully
 *       404:
 *         description: Project not found
 *   delete:
 *     summary: Delete a project
 *     tags: [Projects]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *     responses:
 *       200:
 *         description: Project deleted successfully
 *       404:
 *         description: Project not found
 */
router.get(
  '/:id',
  generalRateLimiter,
  validateParams(projectIdSchema),
  getProjectHandler
);

router.put(
  '/:id',
  generalRateLimiter,
  validateParams(projectIdSchema),
  validateBody(projectUpdateSchema),
  updateProjectHandler
);

router.delete(
  '/:id',
  generalRateLimiter,
  validateParams(projectIdSchema),
  deleteProjectHandler
);

export default router;
