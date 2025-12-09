import {
  fetchCommits,
  fetchComments,
  summarizeCommits as summarizeCommitsUtil,
  summarizeComments as summarizeCommentsUtil,
} from "../services/github.service";
import { logger } from "../utils/logger";
import {
  InternalServerErrorException,
  BadRequestException,
} from "../exceptions";
import {
  CommitsSummaryInput,
  CommentsSummaryInput,
} from "../schemas/rag.schema";

export class GitHubService {
  // GET COMMITS SUMMARY
  public async getCommitsSummary(data: CommitsSummaryInput) {
    try {
      logger.info({ repoUrl: data.repoUrl }, "Fetching commits summary");

      if (!data.repoUrl.includes("github.com")) {
        logger.warn({ repoUrl: data.repoUrl }, "Invalid GitHub repository URL");
        throw new BadRequestException("Only GitHub repositories are supported");
      }

      const commits = await fetchCommits(data.repoUrl, data.githubToken, {
        branch: data.branch,
        perPage: data.perPage,
        since: data.since,
      });

      let summary: string | undefined;
      if (data.generateSummary !== false && commits.length > 0) {
        summary = await summarizeCommitsUtil(commits);
      }

      logger.info(
        { totalCommits: commits.length },
        "Commits summary completed"
      );

      return {
        commits,
        summary,
        totalCommits: commits.length,
      };
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error({ error: error.message }, "Failed to get commits summary");
      throw new InternalServerErrorException(
        `Failed to get commits summary: ${error.message}`
      );
    }
  }

  // GET COMMENTS SUMMARY
  public async getCommentsSummary(data: CommentsSummaryInput) {
    try {
      logger.info({ repoUrl: data.repoUrl }, "Fetching comments summary");

      if (!data.repoUrl.includes("github.com")) {
        logger.warn({ repoUrl: data.repoUrl }, "Invalid GitHub repository URL");
        throw new BadRequestException("Only GitHub repositories are supported");
      }

      const comments = await fetchComments(data.repoUrl, data.githubToken, {
        type: data.type,
        perPage: data.perPage,
        state: data.state,
      });

      let summary: string | undefined;
      if (data.generateSummary !== false && comments.length > 0) {
        summary = await summarizeCommentsUtil(comments);
      }

      logger.info(
        { totalItems: comments.length },
        "Comments summary completed"
      );

      return {
        comments,
        summary,
        totalItems: comments.length,
      };
    } catch (error: any) {
      if (error.statusCode) {
        throw error;
      }
      logger.error({ error: error.message }, "Failed to get comments summary");
      throw new InternalServerErrorException(
        `Failed to get comments summary: ${error.message}`
      );
    }
  }
}
