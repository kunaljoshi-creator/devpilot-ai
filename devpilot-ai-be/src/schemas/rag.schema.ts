import { z } from "zod";

// RAG SCHEMAS

export const RAGIndexSchema = z
  .object({
    repoPath: z.string().optional(),
    folderPath: z.string().optional(),
    files: z.array(z.string()).optional(),
    githubToken: z.string().optional(),
    branch: z.string().optional(),
    chunkSize: z.number().int().min(100).max(2000).optional(),
    chunkOverlap: z.number().int().min(0).max(500).optional(),
  })
  .refine(
    (data) =>
      data.repoPath || data.folderPath || (data.files && data.files.length > 0),
    {
      message: "Must provide repoPath, folderPath, or files",
    }
  );

export const RAGQuerySchema = z.object({
  question: z.string().min(1, "Question is required"),
  indexId: z.string().optional(),
  maxResults: z.number().int().min(1).max(20).optional(),
});

export const CommitsSummarySchema = z.object({
  repoUrl: z.string().url("Invalid repository URL"),
  githubToken: z.string().optional(),
  branch: z.string().optional(),
  perPage: z.number().int().min(1).max(100).optional(),
  since: z.string().optional(),
  generateSummary: z.boolean().optional(),
});

export const CommentsSummarySchema = z.object({
  repoUrl: z.string().url("Invalid repository URL"),
  githubToken: z.string().optional(),
  type: z.enum(["pr", "issue", "both"]).optional(),
  perPage: z.number().int().min(1).max(100).optional(),
  state: z.enum(["open", "closed", "all"]).optional(),
  generateSummary: z.boolean().optional(),
});

export type RAGIndexInput = z.infer<typeof RAGIndexSchema>;
export type RAGQueryInput = z.infer<typeof RAGQuerySchema>;
export type CommitsSummaryInput = z.infer<typeof CommitsSummarySchema>;
export type CommentsSummaryInput = z.infer<typeof CommentsSummarySchema>;
