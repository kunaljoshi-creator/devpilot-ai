import { Chunk } from '../types';
import { logger } from './logger';

const DEFAULT_CHUNK_SIZE = 500; // tokens (approximate)
const DEFAULT_OVERLAP = 50; // tokens (approximate)

/**
 * Estimate token count (rough approximation: 1 token ≈ 4 characters)
 */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/**
 * Split code into chunks with overlap
 */
export function chunkCode(
  content: string,
  filePath: string,
  chunkSize: number = DEFAULT_CHUNK_SIZE,
  overlap: number = DEFAULT_OVERLAP
): Chunk[] {
  const chunks: Chunk[] = [];
  const lines = content.split('\n');
  let currentChunk: string[] = [];
  let currentTokens = 0;
  let startLine = 1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const lineTokens = estimateTokens(line);

    // If adding this line would exceed chunk size, save current chunk
    if (currentTokens + lineTokens > chunkSize && currentChunk.length > 0) {
      const chunkContent = currentChunk.join('\n');
      chunks.push({
        content: chunkContent,
        filePath,
        startLine,
        endLine: startLine + currentChunk.length - 1,
        tokenCount: currentTokens,
      });

      // Start new chunk with overlap
      const overlapLines = Math.floor(overlap / 4); // Rough estimate
      const overlapStart = Math.max(0, currentChunk.length - overlapLines);
      currentChunk = currentChunk.slice(overlapStart);
      currentTokens = estimateTokens(currentChunk.join('\n'));
      startLine = startLine + currentChunk.length;
    }

    currentChunk.push(line);
    currentTokens += lineTokens;
  }

  // Add remaining chunk
  if (currentChunk.length > 0) {
    const chunkContent = currentChunk.join('\n');
    chunks.push({
      content: chunkContent,
      filePath,
      startLine,
      endLine: startLine + currentChunk.length - 1,
      tokenCount: currentTokens,
    });
  }

  logger.debug(
    { filePath, chunkCount: chunks.length },
    'Chunked code file'
  );

  return chunks;
}

/**
 * Chunk multiple files
 */
export function chunkFiles(
  files: Array<{ path: string; content: string }>,
  chunkSize: number = DEFAULT_CHUNK_SIZE,
  overlap: number = DEFAULT_OVERLAP
): Chunk[] {
  const allChunks: Chunk[] = [];

  for (const file of files) {
    const chunks = chunkCode(file.content, file.path, chunkSize, overlap);
    allChunks.push(...chunks);
  }

  return allChunks;
}

/**
 * Smart chunking that respects code structure (functions, classes, etc.)
 */
export function smartChunkCode(
  content: string,
  filePath: string,
  _language: string,
  chunkSize: number = DEFAULT_CHUNK_SIZE
): Chunk[] {
  // For now, use basic chunking
  // In production, you'd want to parse AST and chunk by functions/classes
  return chunkCode(content, filePath, chunkSize);
}

