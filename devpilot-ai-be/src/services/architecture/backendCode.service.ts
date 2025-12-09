import { generateJSON } from "../llm.service";
import { logger } from "../../utils/logger";
import { BackendCodeTemplate } from "../../interfaces";
import { SYSTEM_INSTRUCTION } from "./constants";

export class BackendCodeService {
  public async generate(prompt: string): Promise<BackendCodeTemplate[]> {
    logger.info("Generating backend code templates");

    const codePrompt = `You are a senior full-stack engineer with expertise in backend development, API design, and clean architecture. Generate complete, production-ready backend code templates for the following requirements:

${prompt}

CODE QUALITY STANDARDS:
1. Write production-ready code - NO placeholders, TODOs, or incomplete implementations
2. Follow SOLID principles and clean code practices
3. Include comprehensive error handling with proper error types
4. Add detailed comments explaining complex logic
5. Use modern ES6+/TypeScript features and async/await patterns
6. Implement proper validation and sanitization
7. Follow security best practices (no hardcoded secrets, SQL injection prevention, etc.)
8. Include proper logging at key points
9. Use dependency injection and modular architecture
10. Follow the technology stack's conventions and idioms

Generate 8-12 complete backend code files covering all layers of the application. Each file should have 50+ lines of actual working code.

Return ONLY valid JSON (no markdown, no code blocks) as an array of code templates with filePath, language, description, dependencies, imports, exports, and content fields.`;

    const schema = {
      type: "array",
      items: {
        type: "object",
        properties: {
          filePath: { type: "string" },
          language: { type: "string" },
          description: { type: "string" },
          dependencies: {
            type: "array",
            items: { type: "string" },
          },
          imports: {
            type: "array",
            items: { type: "string" },
          },
          exports: {
            type: "array",
            items: { type: "string" },
          },
          content: { type: "string" },
        },
        required: ["filePath", "language", "description", "content"],
      },
      minItems: 8,
    };

    try {
      const result = await generateJSON<BackendCodeTemplate[]>(
        codePrompt,
        schema,
        SYSTEM_INSTRUCTION
      );

      // Validate the result
      if (!Array.isArray(result) || result.length === 0) {
        logger.warn("Backend code generation returned invalid result");
        return this.createFallbackCodeTemplates();
      }

      // Filter and validate code templates
      const validTemplates = result
        .filter(
          (template: any) =>
            template &&
            template.filePath &&
            template.content &&
            template.language &&
            template.content.trim().length > 100 // Ensure substantial code
        )
        .map((template: any) => ({
          filePath: template.filePath,
          language: template.language || "typescript",
          description: template.description || "Code template",
          dependencies: Array.isArray(template.dependencies)
            ? template.dependencies
            : [],
          imports: Array.isArray(template.imports) ? template.imports : [],
          exports: Array.isArray(template.exports) ? template.exports : [],
          content: template.content.trim(),
        }));

      if (validTemplates.length < 5) {
        logger.warn(
          `Only ${validTemplates.length} valid templates generated, expected at least 8`
        );
        // Supplement with fallbacks if needed
        const fallbacks = this.createFallbackCodeTemplates();
        const combined = [...validTemplates, ...fallbacks];

        // Remove duplicates based on filePath
        const uniqueTemplates = combined.filter(
          (template, index, self) =>
            index === self.findIndex((t) => t.filePath === template.filePath)
        );

        return uniqueTemplates.slice(0, 12);
      }

      logger.info(
        { count: validTemplates.length },
        "Backend code templates generated successfully"
      );

      return validTemplates;
    } catch (error: any) {
      logger.error(
        { error: error.message, stack: error.stack },
        "Failed to generate backend code templates"
      );
      return this.createFallbackCodeTemplates();
    }
  }

  // Helper method to create fallback code templates
  private createFallbackCodeTemplates(): BackendCodeTemplate[] {
    return [
      {
        filePath: "src/index.ts",
        language: "typescript",
        description: "Main application entry point with server initialization",
        dependencies: ["express@^4.18.2", "dotenv@^16.0.3"],
        imports: ["express", "dotenv", "./app", "./config/database"],
        exports: [],
        content: `import dotenv from 'dotenv';
import app from './app';
import { connectDatabase } from './config/database';
import { logger } from './utils/logger';

// Load environment variables
dotenv.config();

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();
    logger.info('Database connected successfully');

    // Start server
    const server = app.listen(PORT, () => {
      logger.info(\`Server running on port \${PORT}\`);
      logger.info(\`Environment: \${process.env.NODE_ENV || 'development'}\`);
    });

    // Graceful shutdown
    const gracefulShutdown = async (signal: string) => {
      logger.info(\`\${signal} received. Starting graceful shutdown...\`);
      
      server.close(async () => {
        logger.info('HTTP server closed');
        
        // Close database connection
        // await closeDatabaseConnection();
        
        logger.info('Graceful shutdown complete');
        process.exit(0);
      });

      // Force shutdown after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown after timeout');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();`,
      },
      {
        filePath: "src/app.ts",
        language: "typescript",
        description: "Express application setup with middleware and routes",
        dependencies: [
          "express@^4.18.2",
          "helmet@^7.0.0",
          "cors@^2.8.5",
          "morgan@^1.10.0",
        ],
        imports: ["express", "helmet", "cors", "morgan"],
        exports: ["app"],
        content: `import express, { Application, Request, Response, NextFunction } from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { errorHandler } from './middleware/error.middleware';
import authRoutes from './routes/auth.routes';
import userRoutes from './routes/user.routes';

const app: Application = express();

// Security middleware
app.use(helmet());

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || '*',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Logging middleware
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// API routes
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.path
  });
});

// Global error handler
app.use(errorHandler);

export default app;`,
      },
      {
        filePath: "src/config/database.ts",
        language: "typescript",
        description: "Database connection configuration with retry logic",
        dependencies: ["pg@^8.11.0"],
        imports: ["pg"],
        exports: ["connectDatabase", "getDatabase"],
        content: `import { Pool } from 'pg';
import { logger } from '../utils/logger';

let pool: Pool | null = null;

const databaseConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'myapp',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'postgres',
  max: parseInt(process.env.DB_POOL_MAX || '20'),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
};

export async function connectDatabase(retries = 5): Promise<Pool> {
  if (pool) {
    return pool;
  }

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      pool = new Pool(databaseConfig);

      // Test connection
      const client = await pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      logger.info('Database connection established successfully');
      return pool;
    } catch (error) {
      logger.error(\`Database connection attempt \${attempt} failed:\`, error);

      if (attempt === retries) {
        throw new Error('Failed to connect to database after multiple attempts');
      }

      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, 1000 * attempt));
    }
  }

  throw new Error('Database connection failed');
}

export function getDatabase(): Pool {
  if (!pool) {
    throw new Error('Database not initialized. Call connectDatabase() first.');
  }
  return pool;
}

export async function closeDatabaseConnection(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
    logger.info('Database connection closed');
  }
}`,
      },
    ];
  }
}
