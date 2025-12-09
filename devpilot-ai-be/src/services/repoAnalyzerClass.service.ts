import { analyzeRepository as analyzeRepositoryUtil } from "../services/repo.service";
import { logger } from "../utils/logger";
import { createInternalServerErrorException } from "../exceptions";
import { RepoAnalyzeInput } from "../schemas/repoAnalyzer.schema";

export class RepoAnalyzerService {
  // ANALYZE REPOSITORY
  public async analyzeRepository(data: RepoAnalyzeInput) {
    try {
      logger.info({ repoUrl: data.repoUrl }, "Starting repository analysis");

      const result = await analyzeRepositoryUtil(data as any);

      logger.info({ repoUrl: data.repoUrl }, "Repository analysis completed");
      return result;
    } catch (error: any) {
      logger.error({ error: error.message }, "Repository analysis failed");
      throw createInternalServerErrorException(
        `Repository analysis failed: ${error.message}`
      );
    }
  }
}
