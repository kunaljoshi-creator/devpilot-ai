import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { z } from "zod";
import { GEMINI_MODEL } from "../../config";
import { ArchitectureComponent } from "../../interfaces";
import { logger } from "../../utils/logger";

export class ArchitecturePlannerService {
  /**
   * Plan architecture components based on user prompt
   */
  public async planComponents(
    prompt: string
  ): Promise<{ components: ArchitectureComponent[]; projectName: string }> {
    try {
      logger.info(
        { promptLength: prompt.length },
        "Planning architecture components for prompt"
      );

      const plannerSchema = z.object({
        components: z.array(z.string()),
        projectName: z.string(),
        reasoning: z.string(),
      });

      const systemInstruction = `You are a Senior Technical Product Manager and Architect.
Your task is to analyze a user's software architecture request and:
1. Determine which documentation components are necessary to provide a comprehensive, production-ready response.
2. Extract a short, descriptive project name (2-4 words) from the prompt to be used for file exports. Examples: "FitTrack", "AI-Messenger", "E-Commerce-Backend".

Mandatory Components:
- systemArchitecture (Always required for baseline design)
- mermaidDiagrams (Always required for visual reference)

Conditional Components (Add if relevant to the prompt):
- apiRoutes: If the project involves an API, web service, or backend.
- databaseSchema: If the project requires data storage, persistence, or complex data models.
- fileStructure: If the user needs to know how to organize the codebase.
- backendCode: If the user needs implementation examples (controllers, services, etc.).
- productOverview: For complex products needing high-level business/feature context.
- realTimeCommunication: If the prompt mentions WebSockets, live updates, chat, collaboration, or low-latency sync.
- securityArchitecture: If the prompt mentions authentication, authorization, encrypted data, or secure systems.
- scalabilityPerformance: If the prompt mentions high traffic, millions of users, performance optimization, or massive scale.
- deploymentStrategy: If the user asks about hosting, CI/CD, K8s, cloud providers, or "how to deploy".
- implementationPlan: If the user needs a roadmap, step-by-step implementation guide, or project phases.

Analyze the prompt carefully and return only the MOST relevant components. Don't overwhelm with irrelevant sections.`;

      const result = (await generateObject({
        model: google(GEMINI_MODEL || "gemini-1.5-flash"),
        system: systemInstruction,
        prompt: `Analyze this prompt and provide the necessary architecture components and a project name:\n\n"${prompt}"`,
        schema: plannerSchema,
        temperature: 0.2, // Low temperature for consistent planning
      } as any)) as {
        object: {
          components: string[];
          projectName: string;
          reasoning: string;
        };
      };

      // Ensure mandatory components are always there
      const finalComponents = Array.from(
        new Set([
          "systemArchitecture",
          "mermaidDiagrams",
          ...(result.object.components as string[]),
        ])
      ) as ArchitectureComponent[];

      logger.info(
        {
          components: finalComponents,
          projectName: result.object.projectName,
          reasoning: result.object.reasoning,
        },
        "Architecture planning complete"
      );
      return {
        components: finalComponents,
        projectName: result.object.projectName,
      };
    } catch (error) {
      logger.error({ error }, "Failed to plan architecture components");
      // Fallback to default 6 components on error
      return {
        components: [
          "systemArchitecture",
          "apiRoutes",
          "databaseSchema",
          "mermaidDiagrams",
          "fileStructure",
          "backendCode",
        ],
        projectName: "Project",
      };
    }
  }
}
