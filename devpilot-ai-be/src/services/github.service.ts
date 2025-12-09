import { Octokit } from "@octokit/rest";
import { logger } from "../utils/logger";
import { generateText } from "./llm.service";
import { GITHUB_TOKEN } from "../config";

const GITHUB_SUMMARY_SYSTEM_INSTRUCTION = `You are a helpful code assistant that summarizes GitHub commits and comments. 
Provide clear, concise summaries that help developers understand code changes quickly. 
Focus on what changed, why it changed, and the impact.`;

/**
 * Parse GitHub repository URL to extract owner and repo
 */
function parseRepoUrl(repoUrl: string): { owner: string; repo: string } | null {
  const match = repoUrl.match(/github\.com[/:]([^/]+)\/([^/]+?)(?:\.git)?$/);
  if (match) {
    return {
      owner: match[1],
      repo: match[2].replace(".git", ""),
    };
  }
  return null;
}

/**
 * Get Octokit client
 * Token is optional - public repos can be accessed without authentication (with rate limits)
 */
function getOctokit(githubToken?: string): Octokit {
  const token = githubToken || GITHUB_TOKEN;

  if (token) {
    return new Octokit({ auth: token });
  }

  // Allow unauthenticated requests for public repositories
  // Note: Rate limits are stricter (60 requests/hour vs 5000/hour with auth)
  logger.warn(
    "No GitHub token provided. Using unauthenticated requests. Rate limits apply."
  );
  return new Octokit();
}

/**
 * Fetch commits from a GitHub repository
 */
export async function fetchCommits(
  repoUrl: string,
  githubToken?: string,
  options?: {
    branch?: string;
    perPage?: number;
    since?: string; // ISO date string
  }
): Promise<
  Array<{
    sha: string;
    message: string;
    author: string;
    date: string;
    url: string;
    filesChanged?: number;
    additions?: number;
    deletions?: number;
  }>
> {
  try {
    const repoInfo = parseRepoUrl(repoUrl);
    if (!repoInfo) {
      throw new Error("Invalid GitHub repository URL");
    }

    const octokit = getOctokit(githubToken);
    const { owner, repo } = repoInfo;

    logger.info(
      { owner, repo, branch: options?.branch },
      "Fetching commits from GitHub"
    );

    const response = await octokit.repos.listCommits({
      owner,
      repo,
      sha: options?.branch,
      per_page: options?.perPage || 30,
      since: options?.since,
    });

    const commits = await Promise.all(
      response.data.map(async (commit) => {
        // Get commit details for stats
        let filesChanged = 0;
        let additions = 0;
        let deletions = 0;

        try {
          const commitDetail = await octokit.repos.getCommit({
            owner,
            repo,
            ref: commit.sha,
          });
          filesChanged = commitDetail.data.files?.length || 0;
          additions = commitDetail.data.stats?.additions || 0;
          deletions = commitDetail.data.stats?.deletions || 0;
        } catch (error) {
          logger.warn(
            { error, sha: commit.sha },
            "Failed to fetch commit details"
          );
        }

        return {
          sha: commit.sha,
          message: commit.commit.message,
          author:
            commit.commit.author?.name || commit.author?.login || "Unknown",
          date:
            commit.commit.author?.date || commit.commit.committer?.date || "",
          url: commit.html_url,
          filesChanged,
          additions,
          deletions,
        };
      })
    );

    logger.info(
      { commitCount: commits.length },
      "Commits fetched successfully"
    );
    return commits;
  } catch (error: any) {
    logger.error({ error, repoUrl }, "Failed to fetch commits");

    // Provide more helpful error messages
    if (error.status === 401 || error.message?.includes("Bad credentials")) {
      throw new Error(
        "GitHub authentication failed. Please check your GitHub token."
      );
    } else if (error.status === 403) {
      throw new Error(
        "GitHub API rate limit exceeded or access denied. For private repos, a GitHub token is required."
      );
    } else if (error.status === 404) {
      throw new Error(
        "Repository not found. Check if the repository exists and is accessible."
      );
    } else if (error.message?.includes("token")) {
      throw new Error(
        "GitHub token is required for private repositories. Provide githubToken or set GITHUB_TOKEN environment variable."
      );
    }

    throw new Error(
      `Failed to fetch commits: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Fetch comments from pull requests and issues
 */
export async function fetchComments(
  repoUrl: string,
  githubToken?: string,
  options?: {
    type?: "pr" | "issue" | "both";
    perPage?: number;
    state?: "open" | "closed" | "all";
  }
): Promise<
  Array<{
    id: number;
    type: "pr" | "issue";
    title: string;
    body: string;
    author: string;
    date: string;
    url: string;
    comments: Array<{
      body: string;
      author: string;
      date: string;
    }>;
  }>
> {
  try {
    const repoInfo = parseRepoUrl(repoUrl);
    if (!repoInfo) {
      throw new Error("Invalid GitHub repository URL");
    }

    const octokit = getOctokit(githubToken);
    const { owner, repo } = repoInfo;
    const type = options?.type || "both";
    const perPage = options?.perPage || 30;
    const state = options?.state || "all";

    logger.info({ owner, repo, type, state }, "Fetching comments from GitHub");

    const results: Array<{
      id: number;
      type: "pr" | "issue";
      title: string;
      body: string;
      author: string;
      date: string;
      url: string;
      comments: Array<{
        body: string;
        author: string;
        date: string;
      }>;
    }> = [];

    // Fetch Pull Requests
    if (type === "pr" || type === "both") {
      let prs;
      try {
        prs = await octokit.pulls.list({
          owner,
          repo,
          state,
          per_page: perPage,
        });
      } catch (prError: any) {
        // If PRs can't be fetched, it might be a private repo or auth issue
        if (
          prError.status === 401 ||
          prError.status === 403 ||
          prError.status === 404
        ) {
          throw prError; // Re-throw to be handled by outer catch
        }
        logger.warn(
          { error: prError, owner, repo },
          "Failed to fetch PRs, continuing with issues only"
        );
        prs = { data: [] };
      }

      for (const pr of prs.data) {
        let comments, reviewComments;
        try {
          comments = await octokit.issues.listComments({
            owner,
            repo,
            issue_number: pr.number,
          });

          reviewComments = await octokit.pulls.listReviewComments({
            owner,
            repo,
            pull_number: pr.number,
          });
        } catch (commentError: any) {
          // If comments can't be fetched, skip them but continue
          logger.warn(
            { error: commentError, prNumber: pr.number },
            "Failed to fetch comments for PR, skipping"
          );
          comments = { data: [] };
          reviewComments = { data: [] };
        }

        results.push({
          id: pr.number,
          type: "pr",
          title: pr.title,
          body: pr.body || "",
          author: pr.user?.login || "Unknown",
          date: pr.created_at,
          url: pr.html_url,
          comments: [
            ...(comments?.data || []).map((c) => ({
              body: c.body || "",
              author: c.user?.login || "Unknown",
              date: c.created_at,
            })),
            ...(reviewComments?.data || []).map((c) => ({
              body: c.body || "",
              author: c.user?.login || "Unknown",
              date: c.created_at,
            })),
          ],
        });
      }
    }

    // Fetch Issues
    if (type === "issue" || type === "both") {
      let issues;
      try {
        issues = await octokit.issues.listForRepo({
          owner,
          repo,
          state,
          per_page: perPage,
        });
      } catch (issueError: any) {
        // If issues can't be fetched, it might be a private repo or auth issue
        if (
          issueError.status === 401 ||
          issueError.status === 403 ||
          issueError.status === 404
        ) {
          throw issueError; // Re-throw to be handled by outer catch
        }
        logger.warn(
          { error: issueError, owner, repo },
          "Failed to fetch issues"
        );
        issues = { data: [] };
      }

      // Filter out PRs (they're included in issues list)
      const actualIssues = issues.data.filter((issue) => !issue.pull_request);

      for (const issue of actualIssues) {
        let comments;
        try {
          comments = await octokit.issues.listComments({
            owner,
            repo,
            issue_number: issue.number,
          });
        } catch (commentError: any) {
          // If comments can't be fetched, skip them but continue
          logger.warn(
            { error: commentError, issueNumber: issue.number },
            "Failed to fetch comments for issue, skipping"
          );
          comments = { data: [] };
        }

        results.push({
          id: issue.number,
          type: "issue",
          title: issue.title,
          body: issue.body || "",
          author: issue.user?.login || "Unknown",
          date: issue.created_at,
          url: issue.html_url,
          comments: (comments?.data || []).map((c) => ({
            body: c.body || "",
            author: c.user?.login || "Unknown",
            date: c.created_at,
          })),
        });
      }
    }

    logger.info(
      { commentCount: results.length },
      "Comments fetched successfully"
    );
    return results;
  } catch (error: any) {
    logger.error({ error, repoUrl }, "Failed to fetch comments");

    // Provide more helpful error messages
    const errorMessage = error.message || "";
    const hasBadCredentials =
      error.status === 401 ||
      errorMessage.includes("Bad credentials") ||
      errorMessage.includes("401");

    if (hasBadCredentials) {
      // Check if token was provided
      const tokenProvided = githubToken || GITHUB_TOKEN;
      if (tokenProvided) {
        throw new Error(
          "GitHub authentication failed. Your GitHub token may be invalid, expired, or revoked. Please check your token and try again."
        );
      } else {
        throw new Error(
          "GitHub token is required for this repository. This appears to be a private repository or requires authentication. Please provide a valid GitHub token."
        );
      }
    } else if (error.status === 403) {
      const isRateLimit =
        errorMessage.includes("rate limit") || errorMessage.includes("403");
      if (isRateLimit) {
        throw new Error(
          "GitHub API rate limit exceeded. Please wait a moment or provide a GitHub token for higher rate limits."
        );
      } else {
        throw new Error(
          "GitHub API access denied. For private repos, a valid GitHub token with appropriate permissions is required."
        );
      }
    } else if (error.status === 404) {
      throw new Error(
        "Repository not found. Check if the repository exists, is accessible, and the URL is correct."
      );
    } else if (
      errorMessage.includes("token") ||
      errorMessage.includes("authentication")
    ) {
      throw new Error(
        "GitHub token is required for private repositories. Provide githubToken or set GITHUB_TOKEN environment variable."
      );
    }

    throw new Error(
      `Failed to fetch comments: ${errorMessage || "Unknown error"}`
    );
  }
}

/**
 * Generate AI summary for commits
 */
export async function summarizeCommits(
  commits: Array<{
    sha: string;
    message: string;
    author: string;
    date: string;
    filesChanged?: number;
    additions?: number;
    deletions?: number;
  }>
): Promise<string> {
  try {
    if (commits.length === 0) {
      return "No commits to summarize.";
    }

    const commitsText = commits
      .map(
        (commit) => `Commit:
SHA: ${commit.sha.substring(0, 7)}
Author: ${commit.author}
Date: ${commit.date}
Message: ${commit.message}
Files Changed: ${commit.filesChanged || "N/A"}
Additions: ${commit.additions || "N/A"}
Deletions: ${commit.deletions || "N/A"}
---`
      )
      .join("\n\n");

    const prompt = `Summarize the following GitHub commits. Provide a clear overview of:
1. Main changes and features
2. Key contributors
3. Overall trends and patterns
4. Notable improvements or fixes

Commits:
${commitsText}`;

    const summary = await generateText(
      prompt,
      GITHUB_SUMMARY_SYSTEM_INSTRUCTION,
      0.7
    );
    return summary;
  } catch (error: any) {
    logger.error({ error }, "Failed to summarize commits");
    throw new Error(`Failed to summarize commits: ${error.message}`);
  }
}

/**
 * Generate AI summary for comments
 */
export async function summarizeComments(
  comments: Array<{
    id: number;
    type: "pr" | "issue";
    title: string;
    body: string;
    author: string;
    date: string;
    comments: Array<{
      body: string;
      author: string;
      date: string;
    }>;
  }>
): Promise<string> {
  try {
    if (comments.length === 0) {
      return "No comments to summarize.";
    }

    const commentsText = comments
      .map(
        (item, i) => `${item.type.toUpperCase()} #${item.id}: ${item.title}
Author: ${item.author}
Date: ${item.date}
Body: ${item.body.substring(0, 500)}${item.body.length > 500 ? "..." : ""}
Comments (${item.comments.length}): ${item.comments
          .map((c) => `\n  - ${c.author}: ${c.body.substring(0, 200)}`)
          .join("")}
---`
      )
      .join("\n\n");

    const prompt = `Summarize the following GitHub pull requests and issues with their comments. Provide:
1. Main discussion topics and concerns
2. Key decisions made
3. Active contributors and their feedback
4. Resolved vs unresolved items
5. Common themes or patterns

Items:
${commentsText}`;

    const summary = await generateText(
      prompt,
      GITHUB_SUMMARY_SYSTEM_INSTRUCTION,
      0.7
    );
    return summary;
  } catch (error: any) {
    logger.error({ error }, "Failed to summarize comments");
    throw new Error(`Failed to summarize comments: ${error.message}`);
  }
}
