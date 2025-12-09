import { z } from "zod";

//ANALYSIS STATUS ENUM
export const AnalysisStatusEnum = z.enum([
  "PENDING",
  "PROCESSING",
  "COMPLETED",
  "FAILED",
]);

//ANALYZE REPO SCHEMA
export const AnalyzeRepoSchema = z.object({
  repoUrl: z.string().url("Invalid repository URL"),
  repoBranch: z.string().default("main"),
  githubToken: z.string().optional(),
  projectId: z.string().optional(),
  projectName: z.string().optional(),
});

//SAVE ANALYSIS SCHEMA
export const SaveAnalysisSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
  repoUrl: z.string().url(),
  repoName: z.string().min(1),
  repoBranch: z.string().default("main"),
  status: AnalysisStatusEnum.default("COMPLETED"),
  summary: z.string().optional(),
  bugs: z.array(z.any()).optional(),
  codeSmells: z.array(z.any()).optional(),
  securityIssues: z.array(z.any()).optional(),
  suggestions: z.array(z.any()).optional(),
  generatedReadme: z.string().optional(),
  filesAnalyzed: z.number().default(0),
  linesOfCode: z.number().default(0),
  errorMessage: z.string().optional(),
});

//GET ANALYSIS SCHEMA
export const GetAnalysisSchema = z.object({
  projectId: z.string().min(1, "Project ID is required"),
});

//TYPE EXPORTS
export type AnalysisStatus = z.infer<typeof AnalysisStatusEnum>;
export type AnalyzeRepoInput = z.infer<typeof AnalyzeRepoSchema>;
export type SaveAnalysisInput = z.infer<typeof SaveAnalysisSchema>;
export type GetAnalysisInput = z.infer<typeof GetAnalysisSchema>;
