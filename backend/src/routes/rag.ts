import { Router } from 'express';
import {
  indexRAGHandler,
  queryRAGHandler,
  commitsSummaryHandler,
  commentsSummaryHandler,
} from '../controllers/ragController';
import { streamRAGQueryHandler } from '../controllers/ragStreamingController';
import { validateBody } from '../middleware/validator';
import { z } from 'zod';
import { aiRateLimiter } from '../middleware/rateLimiter';

const router = Router();

const ragIndexSchema = z.object({
  repoPath: z.string().optional(),
  folderPath: z.string().optional(),
  files: z.array(z.string()).optional(),
  githubToken: z.string().optional(),
  branch: z.string().optional(),
  chunkSize: z.number().int().min(100).max(2000).optional(),
  chunkOverlap: z.number().int().min(0).max(500).optional(),
}).refine(
  (data: any) => data.repoPath || data.folderPath || (data.files && data.files.length > 0),
  {
    message: 'Must provide repoPath, folderPath, or files',
  }
);

const ragQuerySchema = z.object({
  question: z.string().min(1, 'Question is required'),
  indexId: z.string().optional(),
  maxResults: z.number().int().min(1).max(20).optional(),
});

/**
 * @swagger
 * /api/rag/index:
 *   post:
 *     summary: Index codebase for RAG
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RAGIndexRequest'
 *     responses:
 *       200:
 *         description: Codebase indexed successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/index',
  aiRateLimiter,
  validateBody(ragIndexSchema),
  indexRAGHandler
);

/**
 * @swagger
 * /api/rag/query:
 *   post:
 *     summary: Query RAG index
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RAGQueryRequest'
 *     responses:
 *       200:
 *         description: Query processed successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/query',
  aiRateLimiter,
  validateBody(ragQuerySchema),
  queryRAGHandler
);

/**
 * @swagger
 * /api/rag/stream:
 *   post:
 *     summary: Query RAG index with streaming (SSE)
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RAGQueryRequest'
 *     responses:
 *       200:
 *         description: Streaming RAG query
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
  validateBody(ragQuerySchema),
  streamRAGQueryHandler
);

const commitsSummarySchema = z.object({
  repoUrl: z.string().url('Invalid repository URL'),
  githubToken: z.string().optional(),
  branch: z.string().optional(),
  perPage: z.number().int().min(1).max(100).optional(),
  since: z.string().optional(),
  generateSummary: z.boolean().optional(),
});

const commentsSummarySchema = z.object({
  repoUrl: z.string().url('Invalid repository URL'),
  githubToken: z.string().optional(),
  type: z.enum(['pr', 'issue', 'both']).optional(),
  perPage: z.number().int().min(1).max(100).optional(),
  state: z.enum(['open', 'closed', 'all']).optional(),
  generateSummary: z.boolean().optional(),
});

/**
 * @swagger
 * /api/rag/commits:
 *   post:
 *     summary: Get commits summary from GitHub repository
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommitsSummaryRequest'
 *     responses:
 *       200:
 *         description: Commits summary retrieved successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/commits',
  aiRateLimiter,
  validateBody(commitsSummarySchema),
  commitsSummaryHandler
);

/**
 * @swagger
 * /api/rag/comments:
 *   post:
 *     summary: Get comments summary from GitHub repository
 *     tags: [RAG]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CommentsSummaryRequest'
 *     responses:
 *       200:
 *         description: Comments summary retrieved successfully
 *       400:
 *         description: Validation error
 *       429:
 *         description: Rate limit exceeded
 *       500:
 *         description: Internal server error
 */
router.post(
  '/comments',
  aiRateLimiter,
  validateBody(commentsSummarySchema),
  commentsSummaryHandler
);

export default router;
