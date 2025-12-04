import { Router } from 'express';
import { analyzeRepoHandler } from '../controllers/repoAnalyzerController';
import { validateBody } from '../middleware/validator';
import { z } from 'zod';
import { aiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

const repoAnalyzeSchema = z.object({
  repoUrl: z.string().url('Invalid repository URL'),
  githubToken: z.string().optional(),
  branch: z.string().optional(),
});

/**
 * @swagger
 * /api/repo/analyze:
 *   post:
 *     summary: Analyze a GitHub repository
 *     tags: [Repo Analyzer]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RepoAnalyzeRequest'
 *     responses:
 *       200:
 *         description: Repository analyzed successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/analyze',
  aiRateLimiter,
  validateBody(repoAnalyzeSchema),
  analyzeRepoHandler
);

export default router;
