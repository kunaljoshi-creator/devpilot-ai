import { generateJSON } from "../llm.service";
import { logger } from "../../utils/logger";
import { FileStructure } from "../../interfaces";
import { SYSTEM_INSTRUCTION } from "./constants";

export class FileStructureService {
  public async generate(prompt: string): Promise<FileStructure> {
    logger.info("Generating file structure");

    const structurePrompt = `You are a senior software engineer specializing in project architecture and structure design. Generate a complete, production-ready file and folder structure for the following requirements:

${prompt}

DESIGN PRINCIPLES:
1. Follow industry-standard best practices for the chosen technology stack
2. Use clear, consistent naming conventions (kebab-case for files, camelCase for code)
3. Organize by feature/domain when applicable, or by technical layer for smaller projects
4. Include all necessary configuration, documentation, and tooling files
5. Separate concerns (source code, tests, configs, docs, assets, scripts)
6. Make the structure scalable and maintainable
7. Include environment-specific files and examples

Return ONLY valid JSON (no markdown, no code blocks, no explanatory text) with proper structure including directories and files with descriptions.

Generate a complete, professional file structure that a senior developer would create for a production application.`;

    try {
      const result = await generateJSON<FileStructure>(
        structurePrompt,
        {
          type: "object",
          properties: {
            root: { type: "string" },
            description: { type: "string" },
            directories: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  path: { type: "string" },
                  description: { type: "string" },
                  children: { type: "array" },
                },
                required: ["name", "path"],
              },
            },
            files: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  name: { type: "string" },
                  path: { type: "string" },
                  type: { type: "string" },
                  description: { type: "string" },
                  size: { type: "number" },
                },
                required: ["name", "path", "type"],
              },
            },
          },
          required: ["root", "directories", "files"],
        },
        SYSTEM_INSTRUCTION
      );

      // Validation
      if (!result || !result.root) {
        throw new Error("Invalid file structure: missing root");
      }

      if (
        !Array.isArray(result.directories) ||
        result.directories.length < 10
      ) {
        throw new Error(
          "Invalid file structure: insufficient directories (minimum 10 required)"
        );
      }

      if (!Array.isArray(result.files) || result.files.length < 15) {
        throw new Error(
          "Invalid file structure: insufficient files (minimum 15 required)"
        );
      }

      // Validate required files exist
      const requiredFiles = ["package.json", "README.md", ".gitignore"];
      const fileNames = result.files.map((f) => f.name);
      const missingFiles = requiredFiles.filter(
        (rf) => !fileNames.includes(rf)
      );

      if (missingFiles.length > 0) {
        logger.warn(
          `File structure missing recommended files: ${missingFiles.join(", ")}`
        );
      }

      logger.info(
        `Successfully generated file structure with ${result.directories.length} directories and ${result.files.length} files`
      );

      return {
        root: result.root,
        description: result.description,
        directories: result.directories,
        files: result.files,
      };
    } catch (error: any) {
      logger.error("Failed to generate file structure", error);
      throw new Error(`File structure generation failed: ${error.message}`);
    }
  }
}
