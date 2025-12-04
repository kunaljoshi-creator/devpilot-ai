import * as fs from 'fs/promises';
import * as path from 'path';
import { logger } from './logger';

const IGNORED_DIRS = [
  'node_modules',
  '.git',
  '.next',
  'dist',
  'build',
  '.cache',
  'coverage',
  '.vscode',
  '.idea',
  'venv',
  '__pycache__',
  '.env',
  '.DS_Store',
];

const IGNORED_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.woff',
  '.woff2',
  '.ttf',
  '.eot',
  '.mp4',
  '.mp3',
  '.zip',
  '.tar',
  '.gz',
  '.pdf',
];

const CODE_EXTENSIONS = [
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.py',
  '.java',
  '.cpp',
  '.c',
  '.go',
  '.rs',
  '.rb',
  '.php',
  '.swift',
  '.kt',
  '.scala',
  '.clj',
  '.sh',
  '.bash',
  '.sql',
  '.html',
  '.css',
  '.scss',
  '.sass',
  '.less',
  '.json',
  '.yaml',
  '.yml',
  '.xml',
  '.md',
  '.txt',
  '.vue',
  '.svelte',
];

export interface FileContent {
  path: string;
  content: string;
  language: string;
  lines: number;
  size: number;
}

/**
 * Read all code files from a directory recursively
 */
export async function readAllFiles(directory: string): Promise<FileContent[]> {
  const files: FileContent[] = [];

  try {
    await traverseDirectory(directory, directory, files);
    logger.info({ directory, fileCount: files.length }, 'Read all files');
  } catch (error) {
    logger.error({ error, directory }, 'Failed to read files');
    throw error;
  }

  return files;
}

/**
 * Traverse directory recursively
 */
async function traverseDirectory(
  rootDir: string,
  currentDir: string,
  files: FileContent[]
): Promise<void> {
  const entries = await fs.readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relativePath = path.relative(rootDir, fullPath);

    // Skip ignored directories
    if (entry.isDirectory()) {
      if (IGNORED_DIRS.includes(entry.name)) {
        continue;
      }
      await traverseDirectory(rootDir, fullPath, files);
      continue;
    }

    // Skip ignored files
    if (shouldIgnoreFile(entry.name, relativePath)) {
      continue;
    }

    // Read file content
    try {
      const content = await fs.readFile(fullPath, 'utf-8');
      const language = detectLanguage(entry.name);
      const lines = content.split('\n').length;
      const size = Buffer.byteLength(content, 'utf-8');

      files.push({
        path: relativePath,
        content,
        language,
        lines,
        size,
      });
    } catch (error) {
      logger.warn({ error, path: fullPath }, 'Failed to read file');
    }
  }
}

/**
 * Check if file should be ignored
 */
function shouldIgnoreFile(fileName: string, relativePath: string): boolean {
  const ext = path.extname(fileName).toLowerCase();

  // Check extension
  if (IGNORED_EXTENSIONS.includes(ext)) {
    return true;
  }

  // Check if it's a code file
  if (!CODE_EXTENSIONS.includes(ext) && ext !== '') {
    return true;
  }

  // Check if in ignored directory
  const parts = relativePath.split(path.sep);
  return parts.some((part) => IGNORED_DIRS.includes(part));
}

/**
 * Detect programming language from file extension
 */
function detectLanguage(fileName: string): string {
  const ext = path.extname(fileName).toLowerCase();
  const languageMap: Record<string, string> = {
    '.ts': 'typescript',
    '.tsx': 'typescript',
    '.js': 'javascript',
    '.jsx': 'javascript',
    '.py': 'python',
    '.java': 'java',
    '.cpp': 'cpp',
    '.c': 'c',
    '.go': 'go',
    '.rs': 'rust',
    '.rb': 'ruby',
    '.php': 'php',
    '.swift': 'swift',
    '.kt': 'kotlin',
    '.scala': 'scala',
    '.clj': 'clojure',
    '.sh': 'shell',
    '.bash': 'bash',
    '.sql': 'sql',
    '.html': 'html',
    '.css': 'css',
    '.scss': 'scss',
    '.sass': 'sass',
    '.less': 'less',
    '.json': 'json',
    '.yaml': 'yaml',
    '.yml': 'yaml',
    '.xml': 'xml',
    '.md': 'markdown',
    '.txt': 'text',
    '.vue': 'vue',
    '.svelte': 'svelte',
  };

  return languageMap[ext] || 'text';
}

