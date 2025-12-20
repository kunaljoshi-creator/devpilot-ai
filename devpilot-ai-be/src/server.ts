import express, { Express, Request, Response } from "express";
import helmet from "helmet";
import dotenv from "dotenv";
import { resolve } from "path";
import { existsSync } from "fs";

// UTILITIES & MIDDLEWARE
import { logger } from "./utils/logger";
import { generalRateLimiter } from "./middleware/rateLimiter";
import { ErrorMiddleware } from "./middleware/error.middleware";

// CONFIGURATION
import { GEMINI_API_KEY, PORT, NODE_ENV, GEMINI_MODEL } from "./config";

// ROUTES
import { AuthRoute } from "./routes/auth.route";
import { ConversationRoute } from "./routes/conversation.route";
import { ArchitectureRoute } from "./routes/architecture.route";
import { RepoAnalyzerRoute } from "./routes/repoAnalyzer.route";
import { RAGRoute } from "./routes/rag.route";
import { ProjectsRoute } from "./routes/projects.route";
import { DocumentationRoute } from "./routes/documentation.route";

/**
 * Main Server Class
 * Handles Express application setup, middleware configuration, and route registration
 */
class Server {
  public app: Express;
  private port: number;

  constructor() {
    this.app = express();
    this.port = PORT
      ? typeof PORT === "string"
        ? parseInt(PORT, 10)
        : PORT
      : 3006;

    // Initialize server components
    this.loadEnvironment();
    this.validateApiKey();
    this.initializeMiddleware();
    this.initializeRoutes();
    this.initializeErrorHandling();
  }

  /**
   * Load environment variables
   */
  private loadEnvironment(): void {
    const envPath = resolve(process.cwd(), ".env");
    if (existsSync(envPath)) {
      dotenv.config({ path: envPath });
      logger.info({ path: envPath }, "Environment variables loaded");
    } else {
      dotenv.config();
      logger.info("Environment variables loaded from default location");
    }
  }

  /**
   * Validate API key configuration
   */
  private validateApiKey(): void {
    setTimeout(() => {
      const apiKey = GEMINI_API_KEY;
      if (apiKey) {
        const cleanKey =
          apiKey.startsWith('"') && apiKey.endsWith('"')
            ? apiKey.slice(1, -1)
            : apiKey;
        const masked =
          cleanKey.length > 8
            ? `${cleanKey.substring(0, 4)}...${cleanKey.substring(
                cleanKey.length - 4
              )}`
            : "***";
        logger.info(`✅ GEMINI_API_KEY loaded: ${masked}`);
      } else {
        logger.warn("⚠️  GEMINI_API_KEY not found in environment variables");
      }
    }, 100);
  }

  /**
   * Initialize all middleware
   */
  private initializeMiddleware(): void {
    // Trust proxy for rate limiting and IP detection
    this.app.set("trust proxy", 1);

    this.app.use(helmet());
    this.app.use(express.json({ limit: "10mb" }));
    this.app.use(express.urlencoded({ extended: true, limit: "10mb" }));

    // CORS - ALLOW ALL ORIGINS
    this.app.use((_req: Request, res: Response, next) => {
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.setHeader(
        "Access-Control-Allow-Methods",
        "GET, POST, PUT, DELETE, PATCH, OPTIONS"
      );
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, Authorization"
      );
      res.setHeader("Access-Control-Allow-Credentials", "true");

      // HANDLE PREFLIGHT REQUESTS
      if (_req.method === "OPTIONS") {
        return res.status(200).end();
      } else {
        return next();
      }
    });
    this.app.use((req: Request, _res: Response, next) => {
      logger.info(
        {
          method: req.method,
          path: req.path,
          ip: req.ip,
        },
        "Incoming request"
      );
      next();
    });
    this.app.use("/api", generalRateLimiter);
  }

  /**
   * Initialize all routes
   */
  private initializeRoutes(): void {
    this.app.get("/health", (_req: Request, res: Response) => {
      res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
      });
    });

    // Initialize route instances
    const authRoute = new AuthRoute();
    const conversationRoute = new ConversationRoute();
    const architectureRoute = new ArchitectureRoute();
    const repoAnalyzerRoute = new RepoAnalyzerRoute();
    const ragRoute = new RAGRoute();
    const projectsRoute = new ProjectsRoute();
    const documentationRoute = new DocumentationRoute();

    // Register API routes
    this.app.use(authRoute.router);
    this.app.use(conversationRoute.router);
    this.app.use(architectureRoute.router);
    this.app.use(repoAnalyzerRoute.router);
    this.app.use(ragRoute.router);
    this.app.use(projectsRoute.router);
    this.app.use(documentationRoute.router);

    // Root endpoint
    this.app.get("/", (_req: Request, res: Response) => {
      res.json({
        message: "DevPilotAI Backend API",
        version: "1.0.0",
      });
    });
  }

  /**
   * Initialize error handling middleware
   * Must be registered AFTER all routes
   */
  private initializeErrorHandling(): void {
    this.app.use((_req: Request, res: Response) => {
      res.status(404).json({
        message: "Route not found",
      });
    });
    this.app.use(ErrorMiddleware);
  }

  /**
   * Start the server
   */
  public async start(): Promise<void> {
    try {
      // Validate API key
      let apiKey = GEMINI_API_KEY || "";

      if (apiKey.startsWith('"') && apiKey.endsWith('"')) {
        apiKey = apiKey.slice(1, -1);
      }

      if (!apiKey || apiKey.trim() === "") {
        logger.warn("⚠️  GEMINI_API_KEY is not set!");
        logger.warn(
          "   Please set it in your .env file: GEMINI_API_KEY=your_api_key_here"
        );
        logger.warn(
          "   Get your API key from: https://makersuite.google.com/app/apikey"
        );
        logger.warn("   The server will start but API calls will fail.");
      } else {
        const masked =
          apiKey.length > 8
            ? `${apiKey.substring(0, 4)}...${apiKey.substring(
                apiKey.length - 4
              )}`
            : "***";
        logger.info(`✅ GEMINI_API_KEY is configured: ${masked}`);
      }

      // Start listening
      this.app.listen(this.port, () => {
        logger.info(
          {
            port: this.port,
            env: NODE_ENV,
            geminiModel: GEMINI_MODEL,
          },
          "Server started successfully"
        );
      });
    } catch (error) {
      logger.error({ error }, "Failed to start server");
      process.exit(1);
    }
  }

  /**
   * Graceful shutdown handler
   */
  public shutdown(): void {
    logger.info("Shutting down gracefully");
    process.exit(0);
  }
}

// Create server instance
const server = new Server();

// Graceful shutdown handlers
process.on("SIGTERM", () => {
  logger.info("SIGTERM received");
  server.shutdown();
});

process.on("SIGINT", () => {
  logger.info("SIGINT received");
  server.shutdown();
});

// Start the server
server.start();

// Export app for testing
export default server.app;
