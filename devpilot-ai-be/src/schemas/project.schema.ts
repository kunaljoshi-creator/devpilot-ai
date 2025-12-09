import { z } from "zod";

//PROJECT TYPE ENUM
export const ProjectTypeEnum = z.enum([
  "ARCHITECTURE",
  "REPO_ANALYSIS",
  "RAG",
  "COMBINED",
]);

//CREATE PROJECT SCHEMA
export const CreateProjectSchema = z.object({
  name: z
    .string()
    .min(1, "Project name is required")
    .max(200, "Project name must not exceed 200 characters")
    .trim(),
  description: z
    .string()
    .max(1000, "Description must not exceed 1000 characters")
    .trim()
    .optional(),
  type: ProjectTypeEnum.default("COMBINED"),
  prompt: z.string().optional(),
  tags: z.array(z.string()).default([]),
  metadata: z.record(z.any()).optional(),
});

//UPDATE PROJECT SCHEMA
export const UpdateProjectSchema = CreateProjectSchema.partial();

//PROJECT ID SCHEMA
export const ProjectIdSchema = z.object({
  id: z.string().min(1, "Project ID is required"),
});

//LIST PROJECTS QUERY SCHEMA
export const ListProjectsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .default("1")
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0, "Page must be greater than 0"),
  limit: z
    .string()
    .optional()
    .default("20")
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0 && val <= 100, "Limit must be between 1 and 100"),
  type: ProjectTypeEnum.optional(),
  search: z.string().optional(),
});

//TYPE EXPORTS
export type ProjectType = z.infer<typeof ProjectTypeEnum>;
export type CreateProjectInput = z.infer<typeof CreateProjectSchema>;
export type UpdateProjectInput = z.infer<typeof UpdateProjectSchema>;
export type ProjectIdInput = z.infer<typeof ProjectIdSchema>;
export type ListProjectsQueryInput = z.infer<typeof ListProjectsQuerySchema>;
