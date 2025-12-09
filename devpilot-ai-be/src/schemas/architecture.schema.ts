import { z } from "zod";

// Architecture component enum
export const ArchitectureComponentEnum = z.enum([
  'systemArchitecture',
  'apiRoutes',
  'databaseSchema',
  'mermaidDiagrams',
  'fileStructure',
  'backendCode',
]);

//GENERATE ARCHITECTURE SCHEMA
export const GenerateArchitectureSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  selectedComponents: z.array(ArchitectureComponentEnum).optional(),
  projectId: z.string().optional(),
  projectName: z.string().optional(),
});

//GENERATE SINGLE COMPONENT SCHEMA
export const GenerateComponentSchema = z.object({
  prompt: z.string().min(1, "Prompt is required"),
  component: ArchitectureComponentEnum,
  existingData: z.any().optional(), // For context from previously generated components
});

//SAVE ARCHITECTURE SCHEMA
export const SaveArchitectureSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
  systemArchitecture: z.string().min(1, "System architecture is required"),
  apiRoutes: z.array(z.any()),
  databaseSchema: z.any(),
  mermaidDiagrams: z.array(z.any()),
  fileStructure: z.any(),
  backendCode: z.array(z.any()),
  techStack: z.array(z.string()).default([]),
  estimatedComplexity: z.enum(["Low", "Medium", "High"]).optional(),
});

//GET ARCHITECTURE SCHEMA
export const GetArchitectureSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
});

//TYPE EXPORTS
export type GenerateArchitectureInput = z.infer<
  typeof GenerateArchitectureSchema
>;
export type SaveArchitectureInput = z.infer<typeof SaveArchitectureSchema>;
export type GetArchitectureInput = z.infer<typeof GetArchitectureSchema>;
