/**
 * Architecture Memory Service
 * Manages context and memory across architecture generation steps
 * Simplified version without LangChain dependencies
 */

import { logger } from "@/utils/logger";

export interface ComponentData {
  name: string;
  data: any;
  timestamp: Date;
}

export class ArchitectureMemoryService {
  private context: Map<string, ComponentData>;
  private generationId: string;

  constructor() {
    this.context = new Map();
    this.generationId = this.generateId();
  }

  /**
   * Generate unique ID for this generation session
   */
  private generateId(): string {
    return `arch_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Store a generated component for context
   */
  addComponent(componentName: string, data: any): void {
    this.context.set(componentName, {
      name: componentName,
      data,
      timestamp: new Date(),
    });

    logger.info(
      { componentName, generationId: this.generationId },
      "Component added to memory"
    );
  }

  /**
   * Get a specific component
   */
  getComponent(componentName: string): any {
    return this.context.get(componentName)?.data;
  }

  /**
   * Get all components
   */
  getAllComponents(): Map<string, ComponentData> {
    return this.context;
  }

  /**
   * Get formatted context for AI prompts
   */
  getContextSummary(): string {
    if (this.context.size === 0) {
      return "No previous components generated yet.";
    }

    const summaries: string[] = [];

    // System Architecture summary
    const sysArch = this.context.get("systemArchitecture");
    if (sysArch) {
      const preview = this.truncateText(sysArch.data, 500);
      summaries.push(`## System Architecture (Generated)\\n${preview}`);
    }

    // API Routes summary
    const apiRoutes = this.context.get("apiRoutes");
    if (apiRoutes && Array.isArray(apiRoutes.data)) {
      summaries.push(
        `## API Routes (Generated)\\n- Total endpoints: ${
          apiRoutes.data.length
        }\\n- Methods: ${this.extractMethods(apiRoutes.data)}`
      );
    }

    // Database Schema summary
    const dbSchema = this.context.get("databaseSchema");
    if (dbSchema && dbSchema.data.tables) {
      summaries.push(
        `## Database Schema (Generated)\\n- Total tables: ${
          dbSchema.data.tables.length
        }\\n- Tables: ${dbSchema.data.tables
          .map((t: any) => t.name)
          .join(", ")}`
      );
    }

    // Diagrams summary
    const diagrams = this.context.get("mermaidDiagrams");
    if (diagrams && Array.isArray(diagrams.data)) {
      summaries.push(
        `## Diagrams (Generated)\\n- Total diagrams: ${
          diagrams.data.length
        }\\n- Types: ${diagrams.data.map((d: any) => d.type).join(", ")}`
      );
    }

    return summaries.join("\\n\\n");
  }

  /**
   * Get detailed context for specific component generation
   */
  getContextForComponent(componentName: string): string {
    const context: string[] = [];

    switch (componentName) {
      case "apiRoutes":
        // API routes should align with system architecture
        const sysArch = this.getComponent("systemArchitecture");
        if (sysArch) {
          context.push(
            `SYSTEM ARCHITECTURE CONTEXT:\\n${this.truncateText(sysArch, 1000)}`
          );
        }
        break;

      case "databaseSchema":
        // Database should support the APIs
        const apis = this.getComponent("apiRoutes");
        if (apis) {
          context.push(
            `API ROUTES CONTEXT:\\n${JSON.stringify(
              apis.slice(0, 10),
              null,
              2
            )}`
          );
        }
        const arch = this.getComponent("systemArchitecture");
        if (arch) {
          context.push(
            `ARCHITECTURE CONTEXT:\\n${this.truncateText(arch, 800)}`
          );
        }
        break;

      case "mermaidDiagrams":
        // Diagrams should visualize the architecture and database
        const allContext = this.getContextSummary();
        context.push(`PREVIOUS COMPONENTS:\\n${allContext}`);
        break;

      case "fileStructure":
        // File structure should match the architecture
        const archContext = this.getComponent("systemArchitecture");
        if (archContext) {
          context.push(
            `ARCHITECTURE:\\n${this.truncateText(archContext, 800)}`
          );
        }
        break;

      case "backendCode":
        // Code should implement the APIs and use the database
        const apiContext = this.getComponent("apiRoutes");
        const dbContext = this.getComponent("databaseSchema");
        if (apiContext) {
          context.push(
            `API ROUTES:\\n${JSON.stringify(apiContext.slice(0, 5), null, 2)}`
          );
        }
        if (dbContext) {
          context.push(
            `DATABASE SCHEMA:\\n${JSON.stringify(
              dbContext.tables?.slice(0, 3),
              null,
              2
            )}`
          );
        }
        break;
    }

    return context.length > 0
      ? context.join("\\n\\n")
      : "No relevant context available.";
  }

  /**
   * Clear all context (for new generation)
   */
  clear(): void {
    this.context.clear();
    this.generationId = this.generateId();
    logger.info({ generationId: this.generationId }, "Memory cleared");
  }

  /**
   * Get generation statistics
   */
  getStats() {
    return {
      generationId: this.generationId,
      componentsGenerated: this.context.size,
      components: Array.from(this.context.keys()),
    };
  }

  // Helper methods

  private truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + "...";
  }

  private extractMethods(routes: any[]): string {
    const methods = new Set(routes.map((r) => r.method));
    return Array.from(methods).join(", ");
  }
}
