import { streamText } from './llmService';
import { searchChunks, indexExists } from '../rag/vectorStore';
import { generateEmbedding } from '../utils/embeddings';
import { RAGQueryRequest, RAGChunk } from '../types';
import { logger } from '../utils/logger';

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

function buildContext(chunks: RAGChunk[]): string {
  // Sort chunks by relevance score (highest first)
  const sortedChunks = [...chunks].sort((a, b) => b.score - a.score);
  
  // Group chunks by file for better organization
  const chunksByFile = new Map<string, RAGChunk[]>();
  sortedChunks.forEach(chunk => {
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
        return `📍 Lines ${chunk.startLine}-${chunk.endLine} (Relevance: ${(chunk.score * 100).toFixed(1)}%)\n\`\`\`${language}\n${chunk.content}\n\`\`\``;
      })
      .join('\n\n');
    
    contextParts.push(fileHeader + fileChunksText);
  });

  return contextParts.join('\n\n' + '─'.repeat(60) + '\n\n');
}

function getLanguageFromPath(filePath: string): string {
  const ext = filePath.split('.').pop()?.toLowerCase() || '';
  const languageMap: Record<string, string> = {
    'ts': 'typescript',
    'tsx': 'typescript',
    'js': 'javascript',
    'jsx': 'javascript',
    'py': 'python',
    'java': 'java',
    'go': 'go',
    'rs': 'rust',
    'cpp': 'cpp',
    'c': 'c',
    'cs': 'csharp',
    'php': 'php',
    'rb': 'ruby',
    'swift': 'swift',
    'kt': 'kotlin',
    'scala': 'scala',
    'sh': 'bash',
    'yaml': 'yaml',
    'yml': 'yaml',
    'json': 'json',
    'md': 'markdown',
    'sql': 'sql',
    'html': 'html',
    'css': 'css',
    'scss': 'scss',
    'vue': 'vue',
    'svelte': 'svelte',
  };
  return languageMap[ext] || 'text';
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

export type RAGStreamEventType = 
  | 'chunks'
  | 'answer'
  | 'error'
  | 'complete'
  | 'connected'
  | 'closed';

export interface RAGStreamEvent {
  type: RAGStreamEventType;
  data?: any;
  message?: string;
}

/**
 * Stream RAG query responses
 */
export async function* queryRAGStream(
  request: RAGQueryRequest
): AsyncGenerator<RAGStreamEvent, void, unknown> {
  try {
    logger.info({ question: request.question, indexId: request.indexId }, 'Starting streaming RAG query');

    const indexId = request.indexId || 'default';
    const maxResults = request.maxResults || 5;

    // Check if index exists
    const exists = await indexExists(indexId);
    if (!exists) {
      yield {
        type: 'error',
        message: `Index ${indexId} does not exist`,
      };
      return;
    }

    // Step 1: Search for relevant chunks
    const queryEmbedding = await generateEmbedding(request.question);
    const chunks = await searchChunks(indexId, queryEmbedding, maxResults);

    if (chunks.length === 0) {
      yield {
        type: 'error',
        message: 'No relevant code found. Make sure the repository is indexed.',
      };
      return;
    }

    // Send chunks first
    yield {
      type: 'chunks',
      data: chunks,
    };

    // Step 2: Build context from chunks using improved formatting
    const context = buildContext(chunks);

    // Step 3: Build prompt with improved structure
    const prompt = buildQueryPrompt(request.question, context);

    // Step 4: Stream the answer with optimized temperature for better accuracy
    let fullAnswer = '';
    for await (const chunk of streamText(prompt, RAG_SYSTEM_INSTRUCTION, 0.3)) {
      fullAnswer += chunk;
      yield {
        type: 'answer',
        data: fullAnswer,
      };
    }

    // Step 5: Complete
    yield {
      type: 'complete',
      data: {
        answer: fullAnswer,
        chunks: chunks.map((chunk) => ({
          filePath: chunk.filePath,
          startLine: chunk.startLine,
          endLine: chunk.endLine,
          content: chunk.content,
        })),
      },
    };

    logger.info('Streaming RAG query completed');
  } catch (error: any) {
    logger.error({ error }, 'Failed to stream RAG query');
    yield {
      type: 'error',
      message: error.message || 'Failed to query RAG',
    };
  }
}

