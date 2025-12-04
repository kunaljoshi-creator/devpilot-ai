import express, { Express, Request, Response } from 'express';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { resolve } from 'path';
import { existsSync } from 'fs';
import { logger } from './utils/logger';
import { setupCORS } from './middleware/cors';
import { generalRateLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { initDatabase } from './db/projectStore';

// Routes
import architectureRoutes from './routes/architecture';
import repoAnalyzerRoutes from './routes/repoAnalyzer';
import ragRoutes from './routes/rag';
import projectsRoutes from './routes/projects';

// Swagger
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';

// Load environment variables FIRST, before any other imports that might use them
// Try multiple paths to ensure .env is found
const envPath = resolve(process.cwd(), '.env');
if (existsSync(envPath)) {
  dotenv.config({ path: envPath });
  logger.info({ path: envPath }, 'Loaded .env file');
} else {
  // Fallback to default location
  dotenv.config();
  logger.info('Loaded .env from default location');
}

// Log API key status (masked) - but only after logger is available
setTimeout(() => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    // Remove quotes if present
    const cleanKey = apiKey.startsWith('"') && apiKey.endsWith('"') 
      ? apiKey.slice(1, -1) 
      : apiKey;
    const masked = cleanKey.length > 8 
      ? `${cleanKey.substring(0, 4)}...${cleanKey.substring(cleanKey.length - 4)}` 
      : '***';
    logger.info(`✅ GEMINI_API_KEY loaded: ${masked}`);
  } else {
    logger.warn('⚠️  GEMINI_API_KEY not found in environment variables');
  }
}, 100);

const app: Express = express();
const PORT = process.env.PORT || 3002;

// Swagger configuration
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'DevPilotAI Backend API',
      version: '1.0.0',
      description: 'Production-grade backend API for DevPilotAI SaaS',
      contact: {
        name: 'DevPilotAI',
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: 'Development server',
      },
    ],
    tags: [
      { name: 'Architecture', description: 'System architecture generation' },
      { name: 'Repo Analyzer', description: 'Repository analysis' },
      { name: 'RAG', description: 'RAG indexing and querying' },
      { name: 'Projects', description: 'Project management' },
    ],
    components: {
      schemas: {
        ArchitectureRequest: {
          type: 'object',
          required: ['prompt'],
          properties: {
            prompt: {
              type: 'string',
              description: 'Architecture generation prompt',
            },
          },
        },
        ArchitectureResponse: {
          type: 'object',
          properties: {
            systemArchitecture: { type: 'string' },
            apiRoutes: { type: 'array' },
            databaseSchema: { type: 'object' },
            mermaidDiagrams: { type: 'array' },
            fileStructure: { type: 'object' },
            backendCode: { type: 'array' },
          },
        },
        RepoAnalyzeRequest: {
          type: 'object',
          required: ['repoUrl'],
          properties: {
            repoUrl: { type: 'string', format: 'uri' },
            githubToken: { type: 'string' },
            branch: { type: 'string' },
          },
        },
        RAGIndexRequest: {
          type: 'object',
          properties: {
            repoPath: { type: 'string' },
            folderPath: { type: 'string' },
            files: { type: 'array', items: { type: 'string' } },
          },
        },
        RAGQueryRequest: {
          type: 'object',
          required: ['question'],
          properties: {
            question: { type: 'string' },
            indexId: { type: 'string' },
            maxResults: { type: 'number' },
          },
        },
        ProjectSaveRequest: {
          type: 'object',
          required: ['name'],
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            prompt: { type: 'string' },
            architectureResult: { type: 'object' },
            repoAnalysisResult: { type: 'object' },
            ragIndexId: { type: 'string' },
            metadata: { type: 'object' },
          },
        },
      },
    },
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Middleware
app.use(helmet());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// CORS
setupCORS(app);

// Request logging
app.use((req: Request, res: Response, next) => {
  logger.info(
    {
      method: req.method,
      path: req.path,
      ip: req.ip,
    },
    'Incoming request'
  );
  next();
});

// Rate limiting
app.use('/api', generalRateLimiter);

// Health check
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// API Routes
app.use('/api/architecture', architectureRoutes);
app.use('/api/repo', repoAnalyzerRoutes);
app.use('/api/rag', ragRoutes);
app.use('/api/projects', projectsRoutes);

// Swagger documentation
app.use('/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    message: 'DevPilotAI Backend API',
    version: '1.0.0',
    docs: '/docs',
    health: '/health',
  });
});

// Error handling
app.use(notFoundHandler);
app.use(errorHandler);

// Start server
async function startServer() {
  try {
    // Validate required environment variables
    let apiKey = process.env.GEMINI_API_KEY || '';
    // Remove quotes if present
    if (apiKey.startsWith('"') && apiKey.endsWith('"')) {
      apiKey = apiKey.slice(1, -1);
    }
    
    if (!apiKey || apiKey.trim() === '') {
      logger.warn('⚠️  GEMINI_API_KEY is not set!');
      logger.warn('   Please set it in your .env file: GEMINI_API_KEY=your_api_key_here');
      logger.warn('   Get your API key from: https://makersuite.google.com/app/apikey');
      logger.warn('   The server will start but API calls will fail.');
    } else {
      const masked = apiKey.length > 8 
        ? `${apiKey.substring(0, 4)}...${apiKey.substring(apiKey.length - 4)}` 
        : '***';
      logger.info(`✅ GEMINI_API_KEY is configured: ${masked}`);
    }

    // Initialize database
    await initDatabase();

    app.listen(PORT, () => {
      logger.info(
        {
          port: PORT,
          env: process.env.NODE_ENV,
          docs: `http://localhost:${PORT}/docs`,
          geminiModel: process.env.GEMINI_MODEL || 'gemini-1.5-flash',
        },
        'Server started'
      );
    });
  } catch (error) {
    logger.error({ error }, 'Failed to start server');
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  process.exit(0);
});

// Start the server
startServer();

export default app;

