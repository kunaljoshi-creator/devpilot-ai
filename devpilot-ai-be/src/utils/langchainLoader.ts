import { Document } from "@langchain/core/documents";
import { readAllFiles } from "./readFiles";
import { logger } from "./logger";
import { chunkFiles } from "./chunker";

/**
 * Load documents from a directory using LangChain
 */
export async function loadDocumentsFromDirectory(
  directory: string
): Promise<Document[]> {
  try {
    logger.info({ directory }, "Loading documents with LangChain");

    const files = await readAllFiles(directory);
    const documents: Document[] = [];

    for (const file of files) {
      documents.push(
        new Document({
          pageContent: file.content,
          metadata: {
            source: file.path,
            language: file.language,
            lines: file.lines,
            size: file.size,
          },
        })
      );
    }

    logger.info({ documentCount: documents.length }, "Documents loaded");
    return documents;
  } catch (error: any) {
    logger.error({ error, directory }, "Failed to load documents");
    throw new Error(`Failed to load documents: ${error.message}`);
  }
}

/**
 * Split documents into chunks using LangChain's RecursiveCharacterTextSplitter
 */
export function splitDocuments(
  documents: Document[],
  chunkSize: number = 1000,
  chunkOverlap: number = 200
): Document[] {
  try {
    // Use our own chunking implementation
    // Convert documents to file format for our chunker
    const files = documents.map((doc) => ({
      path: (doc.metadata.source as string) || "unknown",
      content: doc.pageContent,
    }));

    // Use our chunker
    const chunks = chunkFiles(files, chunkSize, chunkOverlap);

    // Convert back to Document format
    const splitDocs = chunks.map(
      (chunk, index) =>
        new Document({
          pageContent: chunk.content,
          metadata: {
            source: chunk.filePath,
            startLine: chunk.startLine,
            endLine: chunk.endLine,
            chunkIndex: index,
          },
        })
    );

    logger.info(
      { chunkCount: splitDocs.length },
      "Split documents using chunker"
    );

    // Enhance metadata with line numbers (if not already set)
    const enhancedDocs = splitDocs.map((doc: Document, index: number) => {
      // If line numbers are already set, use them; otherwise estimate
      const existingStartLine = doc.metadata.startLine as number | undefined;
      const existingEndLine = doc.metadata.endLine as number | undefined;

      if (existingStartLine && existingEndLine) {
        // Already has line numbers, just ensure chunkIndex is set
        return new Document({
          pageContent: doc.pageContent,
          metadata: {
            ...doc.metadata,
            chunkIndex: index,
          },
        });
      }

      // Estimate line numbers
      const source = doc.metadata.source as string;
      const originalDoc = documents.find((d) => d.metadata.source === source);
      const lines = doc.pageContent.split("\n");
      const startLine =
        existingStartLine ||
        estimateStartLine(doc.pageContent, originalDoc?.pageContent || "");

      return new Document({
        pageContent: doc.pageContent,
        metadata: {
          ...doc.metadata,
          chunkIndex: index,
          startLine,
          endLine: existingEndLine || startLine + lines.length - 1,
        },
      });
    });

    logger.info(
      {
        originalCount: documents.length,
        chunkCount: enhancedDocs.length,
        avgChunkSize:
          enhancedDocs.length > 0
            ? Math.round(
                enhancedDocs.reduce(
                  (sum: number, d: Document) => sum + d.pageContent.length,
                  0
                ) / enhancedDocs.length
              )
            : 0,
      },
      "Documents split into chunks"
    );

    return enhancedDocs;
  } catch (error: any) {
    logger.error(
      { error, errorStack: error.stack },
      "Failed to split documents"
    );
    throw new Error(`Failed to split documents: ${error.message}`);
  }
}

/**
 * Estimate start line number for a chunk
 */
function estimateStartLine(chunkContent: string, fullContent: string): number {
  if (!fullContent) return 1;

  const index = fullContent.indexOf(chunkContent);
  if (index === -1) return 1;

  // Count newlines before the chunk
  const beforeChunk = fullContent.substring(0, index);
  return beforeChunk.split("\n").length;
}

/**
 * Convert LangChain documents to our Chunk format
 */
import { Chunk } from "../interfaces";

export function documentsToChunks(documents: Document[]): Chunk[] {
  return documents.map((doc) => ({
    content: doc.pageContent,
    filePath: (doc.metadata.source as string) || "unknown",
    startLine: (doc.metadata.startLine as number) || 1,
    endLine: (doc.metadata.endLine as number) || 1,
    tokenCount: estimateTokens(doc.pageContent),
  }));
}

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 characters)
 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}
