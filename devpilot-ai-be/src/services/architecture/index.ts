import { ArchitectureRequest, ArchitectureResponse } from "../../interfaces";
import { logger } from "../../utils/logger";
import { InternalServerErrorException } from "../../exceptions";
import { SystemArchitectureService } from "./systemArchitecture.service";
import { ApiRoutesService } from "./apiRoutes.service";
import { DatabaseSchemaService } from "./databaseSchema.service";
import { MermaidDiagramsService } from "./mermaidDiagrams.service";
import { FileStructureService } from "./fileStructure.service";
import { BackendCodeService } from "./backendCode.service";

export class ArchitectureService {
  private systemArchitectureService: SystemArchitectureService;
  private apiRoutesService: ApiRoutesService;
  private databaseSchemaService: DatabaseSchemaService;
  private mermaidDiagramsService: MermaidDiagramsService;
  private fileStructureService: FileStructureService;
  private backendCodeService: BackendCodeService;

  constructor() {
    // Initialize all sub-services
    this.systemArchitectureService = new SystemArchitectureService();
    this.apiRoutesService = new ApiRoutesService();
    this.databaseSchemaService = new DatabaseSchemaService();
    this.mermaidDiagramsService = new MermaidDiagramsService();
    this.fileStructureService = new FileStructureService();
    this.backendCodeService = new BackendCodeService();
  }

  // GENERATE COMPLETE ARCHITECTURE
  public async generateArchitecture(
    request: ArchitectureRequest
  ): Promise<ArchitectureResponse> {
    try {
      logger.info(
        { promptLength: request.prompt.length },
        "Starting architecture generation"
      );

      // Generate all components in parallel for speed
      const [
        systemArchitecture,
        apiRoutes,
        databaseSchema,
        mermaidDiagrams,
        fileStructure,
        backendCode,
      ] = await Promise.all([
        this.systemArchitectureService.generate(request.prompt),
        this.apiRoutesService.generate(request.prompt),
        this.databaseSchemaService.generate(request.prompt),
        this.mermaidDiagramsService.generate(request.prompt),
        this.fileStructureService.generate(request.prompt),
        this.backendCodeService.generate(request.prompt),
      ]);

      const response: ArchitectureResponse = {
        systemArchitecture,
        apiRoutes: Array.isArray(apiRoutes) ? apiRoutes : [],
        databaseSchema: databaseSchema || { tables: [], relationships: [] },
        mermaidDiagrams: Array.isArray(mermaidDiagrams) ? mermaidDiagrams : [],
        fileStructure: fileStructure || {
          root: "project",
          directories: [],
          files: [],
        },
        backendCode: Array.isArray(backendCode) ? backendCode : [],
      };

      logger.info(
        { components: Object.keys(response) },
        "Architecture generation completed successfully"
      );

      return response;
    } catch (error: any) {
      logger.error({ error: error.message }, "Architecture generation failed");
      throw new InternalServerErrorException(
        `Architecture generation failed: ${error.message}`
      );
    }
  }
}
