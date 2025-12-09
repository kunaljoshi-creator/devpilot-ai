import { ArchitectureComponent } from "../../interfaces/architecture.interface";
import { SystemArchitectureService } from "./systemArchitecture.service";
import { ApiRoutesService } from "./apiRoutes.service";
import { DatabaseSchemaService } from "./databaseSchema.service";
import { MermaidDiagramsService } from "./mermaidDiagrams.service";
import { FileStructureService } from "./fileStructure.service";
import { BackendCodeService } from "./backendCode.service";
import { logger } from "../../utils/logger";

/**
 * Service for generating individual architecture components
 */
export class ComponentGeneratorService {
  private systemArchitectureService: SystemArchitectureService;
  private apiRoutesService: ApiRoutesService;
  private databaseSchemaService: DatabaseSchemaService;
  private mermaidDiagramsService: MermaidDiagramsService;
  private fileStructureService: FileStructureService;
  private backendCodeService: BackendCodeService;

  constructor() {
    this.systemArchitectureService = new SystemArchitectureService();
    this.apiRoutesService = new ApiRoutesService();
    this.databaseSchemaService = new DatabaseSchemaService();
    this.mermaidDiagramsService = new MermaidDiagramsService();
    this.fileStructureService = new FileStructureService();
    this.backendCodeService = new BackendCodeService();
  }

  /**
   * Generate a single architecture component
   */
  public async generateComponent(
    component: ArchitectureComponent,
    prompt: string,
    existingData?: any
  ): Promise<any> {
    logger.info(
      { component, promptLength: prompt.length },
      `Generating ${component}`
    );

    try {
      // Enhance prompt with existing data context if available
      let enhancedPrompt = prompt;
      if (existingData?.systemArchitecture) {
        enhancedPrompt = `${prompt}\n\nContext from previously generated system architecture:\n${existingData.systemArchitecture}`;
      }

      switch (component) {
        case "systemArchitecture":
          return await this.systemArchitectureService.generate(enhancedPrompt);

        case "apiRoutes":
          return await this.apiRoutesService.generate(enhancedPrompt);

        case "databaseSchema":
          return await this.databaseSchemaService.generate(enhancedPrompt);

        case "mermaidDiagrams":
          return await this.mermaidDiagramsService.generate(enhancedPrompt);

        case "fileStructure":
          return await this.fileStructureService.generate(enhancedPrompt);

        case "backendCode":
          return await this.backendCodeService.generate(enhancedPrompt);

        default:
          throw new Error(`Unknown component: ${component}`);
      }
    } catch (error: any) {
      logger.error({ error, component }, `Failed to generate ${component}`);
      throw error;
    }
  }
}
