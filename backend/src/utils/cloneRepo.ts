import simpleGit, { SimpleGit } from 'simple-git';
import * as fs from 'fs/promises';
import * as path from 'path';
import { logger } from './logger';

const REPOS_DIR = path.join(process.cwd(), 'repos');

/**
 * Clone a GitHub repository
 */
export async function cloneGitRepo(
  repoUrl: string,
  githubToken?: string,
  branch?: string
): Promise<string> {
  try {
    // Ensure repos directory exists
    await fs.mkdir(REPOS_DIR, { recursive: true });

    // Extract repo name from URL
    const repoName = extractRepoName(repoUrl);
    const clonePath = path.join(REPOS_DIR, repoName);

    // Remove existing directory if it exists
    try {
      await fs.rm(clonePath, { recursive: true, force: true });
    } catch {
      // Directory doesn't exist, continue
    }

    // Prepare URL with token if provided
    let cloneUrl = repoUrl;
    if (githubToken && repoUrl.includes('github.com')) {
      cloneUrl = repoUrl.replace(
        'https://github.com/',
        `https://${githubToken}@github.com/`
      );
    }

    // Clone repository
    const git: SimpleGit = simpleGit();
    logger.info({ repoUrl, branch }, 'Cloning repository');

    await git.clone(cloneUrl, clonePath, branch ? ['--branch', branch] : []);

    logger.info({ clonePath }, 'Repository cloned successfully');

    return clonePath;
  } catch (error: any) {
    logger.error({ error, repoUrl }, 'Failed to clone repository');
    throw new Error(`Failed to clone repository: ${error.message}`);
  }
}

/**
 * Extract repository name from URL
 */
function extractRepoName(repoUrl: string): string {
  const match = repoUrl.match(/github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?$/);
  if (match) {
    return `${match[1]}-${match[2]}`;
  }
  return path.basename(repoUrl, '.git');
}

/**
 * Clean up cloned repository
 */
export async function cleanupRepo(repoPath: string): Promise<void> {
  try {
    await fs.rm(repoPath, { recursive: true, force: true });
    logger.info({ repoPath }, 'Repository cleaned up');
  } catch (error) {
    logger.warn({ error, repoPath }, 'Failed to cleanup repository');
  }
}

