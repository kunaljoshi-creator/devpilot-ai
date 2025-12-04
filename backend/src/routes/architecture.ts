import { Router } from 'express';
import { generateArchitectureHandler } from '../controllers/architectureController';
import { streamArchitectureHandler } from '../controllers/architectureStreamingController';
import { validateBody } from '../middleware/validator';
import { z } from 'zod';
import { aiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

const architectureSchema = z.object({
  prompt: z.string().min(1, 'Prompt is required'),
});

/**
 * @swagger
 * /api/architecture/generate:
 *   post:
 *     summary: Generate system architecture
 *     tags: [Architecture]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ArchitectureRequest'
 *     responses:
 *       200:
 *         description: Architecture generated successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ArchitectureResponse'
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/generate',
  aiRateLimiter,
  validateBody(architectureSchema),
  generateArchitectureHandler
);

/**
 * @swagger
 * /api/architecture/stream:
 *   post:
 *     summary: Generate system architecture with streaming (SSE)
 *     tags: [Architecture]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ArchitectureRequest'
 *     responses:
 *       200:
 *         description: Streaming architecture generation
 *         content:
 *           text/event-stream:
 *             schema:
 *               type: string
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/stream',
  aiRateLimiter,
  validateBody(architectureSchema),
  streamArchitectureHandler
);

export default router;
