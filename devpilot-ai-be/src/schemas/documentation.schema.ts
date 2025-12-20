import { z } from "zod";

// DOCUMENTATION TYPE ENUM
export const DocumentationTypeEnum = z.enum([
  "PRODUCT_OVERVIEW",
  "TECHNICAL_ARCHITECTURE",
  "API_REFERENCE",
  "DEVELOPER_GUIDE",
  "COMPREHENSIVE",
]);

// GENERATE DOCUMENTATION REQUEST
export const GenerateDocumentationSchema = z.object({
  projectId: z.string().ulid("Invalid project ID format").optional(),
  prompt: z.string().min(10, "Prompt must be at least 10 characters").optional(),
  type: DocumentationTypeEnum.default("COMPREHENSIVE"),
  options: z
    .object({
      includeDiagrams: z.boolean().default(true),
      includeUseCases: z.boolean().default(true),
      includeWorkflows: z.boolean().default(true),
      includeTechStack: z.boolean().default(true),
      customSections: z.array(z.string()).optional(),
    })
    .optional(),
}).refine(
  (data) => data.projectId || data.prompt,
  {
    message: "Either projectId or prompt must be provided",
    path: ["projectId"],
  }
);

export type GenerateDocumentationInput = z.infer<
  typeof GenerateDocumentationSchema
>;

// UPDATE DOCUMENTATION REQUEST
export const UpdateDocumentationSchema = z.object({
  productOverview: z.string().optional(),
  coreFeatures: z.array(z.any()).optional(),
  technicalArchitecture: z.string().optional(),
  architectureDiagrams: z.array(z.any()).optional(),
  dataModels: z.string().optional(),
  apiReference: z.string().optional(),
  workflows: z.array(z.any()).optional(),
  useCases: z.array(z.any()).optional(),
  techStack: z.any().optional(),
  securityFeatures: z.string().optional(),
});

export type UpdateDocumentationInput = z.infer<
  typeof UpdateDocumentationSchema
>;

// EXPORT DOCUMENTATION REQUEST
export const ExportDocumentationSchema = z.object({
  format: z.enum(["markdown", "html", "pdf"]).default("markdown"),
  includeTableOfContents: z.boolean().default(true),
  includeDiagrams: z.boolean().default(true),
});

export type ExportDocumentationInput = z.infer<
  typeof ExportDocumentationSchema
>;

// DOCUMENTATION ID SCHEMA
export const DocumentationIdSchema = z.object({
  id: z.string().min(1, "Documentation ID is required"),
});

export type DocumentationIdInput = z.infer<typeof DocumentationIdSchema>;

// PROJECT ID SCHEMA (for documentation routes)
export const DocumentationProjectIdSchema = z.object({
  projectId: z.string().ulid("Invalid project ID format"),
});

export type DocumentationProjectIdInput = z.infer<
  typeof DocumentationProjectIdSchema
>;

// DOCUMENTATION RESPONSE
export interface DocumentationResponse {
  id: string;
  projectId: string;
  type: string;
  productOverview?: string;
  coreFeatures?: any[];
  technicalArchitecture?: string;
  architectureDiagrams?: any[];
  dataModels?: string;
  apiReference?: string;
  workflows?: any[];
  useCases?: any[];
  techStack?: any;
  securityFeatures?: string;
  generatedFrom: string[];
  wordCount: number;
  diagramCount: number;
  createdAt: Date;
  updatedAt: Date;
}
