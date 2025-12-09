import { z } from "zod";

//CREATE CONVERSATION SCHEMA
export const CreateConversationSchema = z.object({
  title: z
    .string()
    .min(1, "Title must not be empty")
    .max(200, "Title must not exceed 200 characters")
    .trim()
    .optional(),
  firstMessage: z
    .object({
      role: z.enum(["user", "assistant"], {
        errorMap: () => ({
          message: "Role must be either 'user' or 'assistant'",
        }),
      }),
      content: z.string().min(1, "Message content is required"),
      metadata: z.record(z.any()).optional(),
    })
    .optional(),
});

//ADD MESSAGE SCHEMA
export const AddMessageSchema = z.object({
  role: z.enum(["user", "assistant"], {
    errorMap: () => ({ message: "Role must be either 'user' or 'assistant'" }),
  }),
  content: z.string().min(1, "Message content is required"),
  metadata: z.record(z.any()).optional(),
});

//UPDATE CONVERSATION SCHEMA
export const UpdateConversationSchema = z.object({
  title: z
    .string()
    .min(1, "Title must not be empty")
    .max(200, "Title must not exceed 200 characters")
    .trim(),
});

//CONVERSATION ID SCHEMA
export const ConversationIdSchema = z.object({
  id: z.string().min(1, "Conversation ID is required"),
});

//LIST CONVERSATIONS QUERY SCHEMA
export const ListConversationsQuerySchema = z.object({
  page: z
    .string()
    .optional()
    .default("1")
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0, "Page must be greater than 0"),
  limit: z
    .string()
    .optional()
    .default("10")
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0 && val <= 100, "Limit must be between 1 and 100"),
  search: z.string().optional(),
});

//SEARCH CONVERSATIONS SCHEMA
export const SearchConversationsSchema = z.object({
  query: z.string().min(1, "Search query is required"),
  limit: z
    .string()
    .optional()
    .default("20")
    .transform((val) => parseInt(val, 10))
    .refine((val) => val > 0 && val <= 100, "Limit must be between 1 and 100"),
});

//TYPE EXPORTS
export type CreateConversationInput = z.infer<typeof CreateConversationSchema>;
export type AddMessageInput = z.infer<typeof AddMessageSchema>;
export type UpdateConversationInput = z.infer<typeof UpdateConversationSchema>;
export type ConversationIdInput = z.infer<typeof ConversationIdSchema>;
export type ListConversationsQueryInput = z.infer<
  typeof ListConversationsQuerySchema
>;
export type SearchConversationsInput = z.infer<
  typeof SearchConversationsSchema
>;
