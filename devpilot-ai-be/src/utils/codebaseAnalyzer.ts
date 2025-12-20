import * as fs from "fs";
import * as path from "path";
import { logger } from "./logger";

// ANALYZE PRISMA SCHEMA
export function analyzePrismaSchema(schemaPath: string) {
  try {
    const schemaContent = fs.readFileSync(schemaPath, "utf-8");

    // Extract models
    const modelRegex = /model\s+(\w+)\s*{([^}]*)}/g;
    const models: any[] = [];
    let match;

    while ((match = modelRegex.exec(schemaContent)) !== null) {
      const modelName = match[1];
      const modelBody = match[2];

      models.push({
        name: modelName,
        fields: extractFields(modelBody),
        relations: extractRelations(modelBody),
      });
    }

    // Extract enums
    const enumRegex = /enum\s+(\w+)\s*{([^}]*)}/g;
    const enums: any[] = [];

    while ((match = enumRegex.exec(schemaContent)) !== null) {
      const enumName = match[1];
      const enumBody = match[2];
      const values = enumBody
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line && !line.startsWith("//"));

      enums.push({
        name: enumName,
        values,
      });
    }

    logger.info(
      { models: models.length, enums: enums.length },
      "Analyzed Prisma schema"
    );

    return {
      models,
      enums,
      rawSchema: schemaContent,
    };
  } catch (error) {
    logger.error({ error, schemaPath }, "Failed to analyze Prisma schema");
    throw error;
  }
}

function extractFields(modelBody: string) {
  const lines = modelBody.split("\n");
  const fields: any[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("//") || trimmed.startsWith("@@")) {
      continue;
    }

    const fieldMatch = trimmed.match(/^(\w+)\s+(\w+[\[\]?]*)/);
    if (fieldMatch) {
      fields.push({
        name: fieldMatch[1],
        type: fieldMatch[2],
      });
    }
  }

  return fields;
}

function extractRelations(modelBody: string) {
  const lines = modelBody.split("\n");
  const relations: string[] = [];

  for (const line of lines) {
    if (line.includes("@relation")) {
      const fieldMatch = line.trim().match(/^(\w+)\s+(\w+)/);
      if (fieldMatch) {
        relations.push(fieldMatch[2]);
      }
    }
  }

  return relations;
}

// ANALYZE API ROUTES
export function analyzeAPIRoutes(routesDir: string) {
  try {
    const routes: any[] = [];
    const files = fs.readdirSync(routesDir);

    for (const file of files) {
      if (file.endsWith(".route.ts") || file.endsWith(".ts")) {
        const filePath = path.join(routesDir, file);
        const content = fs.readFileSync(filePath, "utf-8");

        // Extract route definitions
        const routeName = file.replace(".route.ts", "").replace(".ts", "");
        const endpoints = extractEndpoints(content);

        if (endpoints.length > 0) {
          routes.push({
            name: routeName,
            file,
            endpoints,
          });
        }
      }
    }

    logger.info({ routes: routes.length }, "Analyzed API routes");
    return routes;
  } catch (error) {
    logger.error({ error, routesDir }, "Failed to analyze API routes");
    return [];
  }
}

function extractEndpoints(content: string) {
  const endpoints: any[] = [];
  const methodRegex =
    /router\.(get|post|put|delete|patch)\s*\(\s*["']([^"']+)["']/g;
  let match;

  while ((match = methodRegex.exec(content)) !== null) {
    endpoints.push({
      method: match[1].toUpperCase(),
      path: match[2],
    });
  }

  return endpoints;
}

// ANALYZE CONTROLLERS
export function analyzeControllers(controllersDir: string) {
  try {
    const controllers: any[] = [];
    const files = fs.readdirSync(controllersDir);

    for (const file of files) {
      if (file.endsWith(".controller.ts")) {
        const filePath = path.join(controllersDir, file);
        const content = fs.readFileSync(filePath, "utf-8");

        const controllerName = file.replace(".controller.ts", "");
        const methods = extractControllerMethods(content);

        controllers.push({
          name: controllerName,
          file,
          methods,
        });
      }
    }

    logger.info({ controllers: controllers.length }, "Analyzed controllers");
    return controllers;
  } catch (error) {
    logger.error({ error, controllersDir }, "Failed to analyze controllers");
    return [];
  }
}

function extractControllerMethods(content: string) {
  const methods: string[] = [];
  const methodRegex = /public\s+(\w+)\s*=/g;
  let match;

  while ((match = methodRegex.exec(content)) !== null) {
    methods.push(match[1]);
  }

  return methods;
}

// ANALYZE SERVICES
export function analyzeServices(servicesDir: string) {
  try {
    const services: any[] = [];
    const files = fs.readdirSync(servicesDir);

    for (const file of files) {
      if (file.endsWith(".service.ts")) {
        const serviceName = file.replace(".service.ts", "");
        services.push({
          name: serviceName,
          file,
        });
      }
    }

    logger.info({ services: services.length }, "Analyzed services");
    return services;
  } catch (error) {
    logger.error({ error, servicesDir }, "Failed to analyze services");
    return [];
  }
}

// DETECT TECH STACK
export function detectTechStack(packageJsonPath: string) {
  try {
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf-8"));

    const dependencies = {
      ...packageJson.dependencies,
      ...packageJson.devDependencies,
    };

    const techStack = {
      runtime: detectRuntime(dependencies),
      framework: detectFramework(dependencies),
      database: detectDatabase(dependencies),
      ai: detectAI(dependencies),
      authentication: detectAuth(dependencies),
      validation: detectValidation(dependencies),
      utilities: Object.keys(dependencies),
    };

    logger.info("Detected tech stack");
    return { techStack, packageJson };
  } catch (error) {
    logger.error({ error, packageJsonPath }, "Failed to detect tech stack");
    return { techStack: {}, packageJson: {} };
  }
}

function detectRuntime(deps: any) {
  if (deps["bun"]) return "Bun";
  if (deps["@types/node"]) return "Node.js";
  return "Unknown";
}

function detectFramework(deps: any) {
  if (deps["express"]) return "Express.js";
  if (deps["fastify"]) return "Fastify";
  if (deps["koa"]) return "Koa";
  return "Unknown";
}

function detectDatabase(deps: any) {
  const databases: string[] = [];
  if (deps["@prisma/client"]) databases.push("Prisma ORM");
  if (deps["mongodb"]) databases.push("MongoDB");
  if (deps["pg"]) databases.push("PostgreSQL");
  if (deps["mysql2"]) databases.push("MySQL");
  if (deps["@qdrant/js-client-rest"]) databases.push("Qdrant (Vector DB)");
  return databases;
}

function detectAI(deps: any) {
  const ai: string[] = [];
  if (deps["@google/generative-ai"]) ai.push("Google Gemini AI");
  if (deps["@ai-sdk/google"]) ai.push("Vercel AI SDK");
  if (deps["langchain"]) ai.push("LangChain");
  if (deps["openai"]) ai.push("OpenAI");
  return ai;
}

function detectAuth(deps: any) {
  const auth: string[] = [];
  if (deps["jsonwebtoken"]) auth.push("JWT");
  if (deps["bcrypt"]) auth.push("bcrypt");
  if (deps["passport"]) auth.push("Passport.js");
  return auth;
}

function detectValidation(deps: any) {
  const validation: string[] = [];
  if (deps["zod"]) validation.push("Zod");
  if (deps["joi"]) validation.push("Joi");
  if (deps["express-validator"]) validation.push("express-validator");
  return validation;
}

// CALCULATE PROJECT COMPLEXITY
export function calculateComplexity(analysis: any) {
  let score = 0;

  // Models
  if (analysis.prismaSchema?.models) {
    score += analysis.prismaSchema.models.length * 2;
  }

  // Routes
  if (analysis.routes) {
    score += analysis.routes.length * 3;
  }

  // Controllers
  if (analysis.controllers) {
    score += analysis.controllers.length * 2;
  }

  // Services
  if (analysis.services) {
    score += analysis.services.length * 2;
  }

  if (score < 20) return "Low";
  if (score < 50) return "Medium";
  return "High";
}
