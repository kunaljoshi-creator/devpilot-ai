import { cloneGitRepo, cleanupRepo } from "../utils/cloneRepo";
import { chunkFiles } from "../utils/chunker";
import { generateEmbedding } from "../utils/embeddings";
import { generateText } from "./llm.service";
import { storeChunks, searchChunks, indexExists } from "../rag/vectorStore";
import {
  RAGIndexRequest,
  RAGIndexResponse,
  RAGQueryRequest,
  RAGQueryResponse,
  RAGChunk,
  LineRange,
} from "../interfaces";
import { logger } from "../utils/logger";
import { ulid } from "ulid";
import {
  loadDocumentsFromDirectory,
  splitDocuments,
  documentsToChunks,
} from "../utils/langchainLoader";

const RAG_SYSTEM_INSTRUCTION = `You are an expert code assistant specializing in understanding and explaining codebases. Your role is to provide accurate, detailed, and helpful answers about code repositories.

Guidelines:
1. **Accuracy First**: Only use information from the provided code context. If the context doesn't contain enough information, say so clearly.
2. **Be Specific**: Always cite exact file paths and line numbers when referencing code. Use the format: \`file/path.ts:42-58\`
3. **Provide Context**: Explain not just what the code does, but also how it fits into the larger system when relevant.
4. **Code Examples**: Include relevant code snippets from the context to support your explanations.
5. **Structure**: Organize your answers clearly with:
   - A direct answer to the question
   - Detailed explanation with code references
   - Related information or patterns found in the codebase
6. **Clarity**: Use clear, professional language. Break down complex concepts into understandable parts.
7. **Completeness**: If multiple files are relevant, mention all of them. Show the relationships between different parts of the codebase.

When you don't have enough information in the context, be honest about it and suggest what additional information might be needed.`;

/**
 * Index a repository or folder for RAG using LangChain
 */
export async function indexForRAG(
  request: RAGIndexRequest
): Promise<RAGIndexResponse> {
  let repoPath: string | null = null;

  try {
    const indexId =  ulid();
    logger.info({ indexId, request }, "Starting RAG indexing with LangChain");

    let chunks: Array<{
      content: string;
      filePath: string;
      startLine: number;
      endLine: number;
      tokenCount: number;
    }> = [];
    let filesProcessed = 0;

    if (request.repoPath) {
      // Clone and read from repo using LangChain
      repoPath = await cloneGitRepo(
        request.repoPath,
        request.githubToken,
        request.branch
      );

      // Load documents using LangChain
      const documents = await loadDocumentsFromDirectory(repoPath);
      filesProcessed = documents.length;

      // Split documents with LangChain's RecursiveCharacterTextSplitter
      const chunkSize = request.chunkSize || 1000;
      const chunkOverlap = request.chunkOverlap || 200;
      const splitDocs = splitDocuments(documents, chunkSize, chunkOverlap);

      // Convert to our Chunk format
      chunks = documentsToChunks(splitDocs);

      logger.info(
        {
          indexId,
          documentsLoaded: documents.length,
          chunkCount: chunks.length,
        },
        "Repository loaded and chunked with LangChain"
      );
    } else if (request.folderPath) {
      // Read from local folder using LangChain
      const documents = await loadDocumentsFromDirectory(request.folderPath);
      filesProcessed = documents.length;

      const chunkSize = request.chunkSize || 1000;
      const chunkOverlap = request.chunkOverlap || 200;
      const splitDocs = splitDocuments(documents, chunkSize, chunkOverlap);
      chunks = documentsToChunks(splitDocs);

      logger.info(
        {
          indexId,
          documentsLoaded: documents.length,
          chunkCount: chunks.length,
        },
        "Folder loaded and chunked with LangChain"
      );
    } else if (request.files && request.files.length > 0) {
      // Use provided files (fallback to basic chunking)
      const files = request.files.map((content, i) => ({
        path: `file_${i}`,
        content,
      }));
      filesProcessed = files.length;
      chunks = chunkFiles(
        files,
        request.chunkSize || 500,
        request.chunkOverlap || 50
      );

      logger.info({ indexId, chunkCount: chunks.length }, "Files chunked");
    } else {
      throw new Error("Must provide repoPath, folderPath, or files");
    }

    // Store chunks in vector DB
    await storeChunks(indexId, chunks);

    logger.info(
      { indexId, chunksIndexed: chunks.length },
      "RAG indexing complete"
    );

    return {
      success: true,
      chunksIndexed: chunks.length,
      filesProcessed,
      indexId,
    };
  } catch (error: any) {
    logger.error({ error }, "RAG indexing failed");
    throw new Error(`RAG indexing failed: ${error.message}`);
  } finally {
    if (repoPath) {
      await cleanupRepo(repoPath).catch((err) => {
        logger.warn({ error: err }, "Failed to cleanup repo");
      });
    }
  }
}

/**
 * Query RAG index
 */
export async function queryRAG(
  request: RAGQueryRequest
): Promise<RAGQueryResponse> {
  try {
    const indexId = request.indexId || "default";
    const maxResults = request.maxResults || 5;

    logger.info({ indexId, question: request.question }, "Querying RAG");

    // Check if index exists
    const exists = await indexExists(indexId);
    if (!exists) {
      logger.warn({ indexId }, "RAG index does not exist");
      throw new Error(
        `Index ${indexId} does not exist. The index may have been cleared (server restart clears in-memory indexes). Please re-index the repository.`
      );
    }

    // Generate query embedding
    const queryEmbedding = await generateEmbedding(request.question);

    // Search for similar chunks
    const chunks = await searchChunks(indexId, queryEmbedding, maxResults);

    if (chunks.length === 0) {
      return {
        answer: "No relevant code found in the indexed codebase.",
        chunks: [],
        filePaths: [],
        lineRanges: [],
        confidence: 0,
      };
    }

    // Build context from chunks
    const context = buildContext(chunks);

    // Generate answer using LLM with optimized temperature for better accuracy
    const prompt = buildQueryPrompt(request.question, context);
    // Lower temperature (0.3) for more factual, consistent answers
    // Higher maxTokens for detailed explanations
    const answer = await generateText(
      prompt,
      RAG_SYSTEM_INSTRUCTION,
      0.3,
      8192
    );

    // Extract file paths and line ranges
    const filePaths = Array.from(new Set(chunks.map((c) => c.filePath)));
    const lineRanges: LineRange[] = chunks.map((c) => ({
      file: c.filePath,
      start: c.startLine,
      end: c.endLine,
    }));

    // Calculate average confidence
    const confidence =
      chunks.reduce((sum, c) => sum + c.score, 0) / chunks.length;

    logger.info(
      { indexId, chunksFound: chunks.length, confidence },
      "RAG query complete"
    );

    return {
      answer,
      chunks,
      filePaths,
      lineRanges,
      confidence,
    };
  } catch (error: any) {
    logger.error({ error }, "RAG query failed");
    throw new Error(`RAG query failed: ${error.message}`);
  }
}

function buildContext(chunks: RAGChunk[]): string {
  // Sort chunks by relevance score (highest first)
  const sortedChunks = [...chunks].sort((a, b) => b.score - a.score);

  // Group chunks by file for better organization
  const chunksByFile = new Map<string, RAGChunk[]>();
  sortedChunks.forEach((chunk) => {
    const file = chunk.filePath;
    if (!chunksByFile.has(file)) {
      chunksByFile.set(file, []);
    }
    chunksByFile.get(file)!.push(chunk);
  });

  // Build context with better organization
  let contextParts: string[] = [];

  chunksByFile.forEach((fileChunks, filePath) => {
    const fileHeader = `📁 File: ${filePath}\n`;
    const fileChunksText = fileChunks
      .map((chunk, i) => {
        const language = getLanguageFromPath(filePath);
        return `📍 Lines ${chunk.startLine}-${chunk.endLine} (Relevance: ${(
          chunk.score * 100
        ).toFixed(1)}%)\n\`\`\`${language}\n${chunk.content}\n\`\`\``;
      })
      .join("\n\n");

    contextParts.push(fileHeader + fileChunksText);
  });

  return contextParts.join("\n\n" + "─".repeat(60) + "\n\n");
}

function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split(".").pop()?.toLowerCase() || "";
  const languageMap: Record<string, string> = {
    ts: "typescript",
    tsx: "typescript",
    js: "javascript",
    jsx: "javascript",
    py: "python",
    java: "java",
    go: "go",
    rs: "rust",
    cpp: "cpp",
    c: "c",
    cs: "csharp",
    php: "php",
    rb: "ruby",
    swift: "swift",
    kt: "kotlin",
    scala: "scala",
    sh: "bash",
    yaml: "yaml",
    yml: "yaml",
    json: "json",
    md: "markdown",
    sql: "sql",
    html: "html",
    css: "css",
    scss: "scss",
    vue: "vue",
    svelte: "svelte",
  };
  return languageMap[ext] || "text";
}

function buildQueryPrompt(question: string, context: string): string {
  return `You are analyzing a codebase to answer the following question:

**Question:** ${question}

**Code Context from Repository:**

${context}

**Instructions:**
1. Analyze the provided code context carefully to understand what it does and how it relates to the question.
2. Provide a comprehensive answer that:
   - Directly addresses the question with specific details
   - References exact file paths and line numbers using the format: \`file/path.ts:42-58\`
   - Includes relevant code snippets from the context to support your explanation
   - Explains the relationships between different parts of the code when relevant
   - Identifies patterns, architecture decisions, or design choices visible in the code
3. If the question asks about:
   - **How something works**: Explain the flow, logic, and key components
   - **Where something is**: Provide exact file paths and line numbers
   - **Why something is done**: Explain the reasoning based on the code structure
   - **What something does**: Describe functionality with code examples
4. If multiple files are involved, explain how they work together.
5. If the context doesn't fully answer the question, acknowledge what's missing and provide what you can determine from the available code.

**Format your answer:**
- Start with a clear, direct answer
- Use markdown formatting for code blocks and file references
- Organize information logically with clear sections if needed
- End with a summary if the answer is complex

Now provide your detailed answer:`;
}
