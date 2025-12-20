import { Request, Response, NextFunction } from "express";
import { DocumentationService } from "../services/documentation.service";
import { logger } from "../utils/logger";
import {
  GenerateDocumentationInput,
  UpdateDocumentationInput,
} from "../schemas/documentation.schema";
import puppeteer from "puppeteer";

export class DocumentationController {
  private documentationService = new DocumentationService();

  // GENERATE DOCUMENTATION
  public generateDocumentation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const body: GenerateDocumentationInput = request.body;
      const userId = (request as any).user?.id;

      if (!userId) {
        response.status(401).json({ error: "Unauthorized" });
        return;
      }

      logger.info(
        { projectId: body.projectId, hasPrompt: !!body.prompt, type: body.type },
        "Documentation generation request received"
      );

      // Pass userId to service for prompt-based generation
      const documentation =
        await this.documentationService.generateDocumentation({
          ...body,
          userId,
        } as any);

      logger.info("Documentation generated successfully");
      response.status(200).json({
        success: true,
        data: documentation,
      });
    } catch (error) {
      logger.error({ error }, "Documentation generation failed");
      next(error);
    }
  };

  // GET DOCUMENTATION
  public getDocumentation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { projectId } = request.params;
      const userId = (request as any).user?.id;

      if (!userId) {
        response.status(401).json({ error: "Unauthorized" });
        return;
      }

      const documentation = await this.documentationService.getDocumentation(
        projectId,
        userId
      );

      response.status(200).json({
        success: true,
        data: documentation,
      });
    } catch (error) {
      logger.error({ error }, "Failed to get documentation");
      next(error);
    }
  };

  // UPDATE DOCUMENTATION
  public updateDocumentation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const body: UpdateDocumentationInput = request.body;
      const userId = (request as any).user?.id;

      if (!userId) {
        response.status(401).json({ error: "Unauthorized" });
        return;
      }

      const documentation = await this.documentationService.updateDocumentation(
        id,
        userId,
        body
      );

      logger.info({ id }, "Documentation updated successfully");
      response.status(200).json({
        success: true,
        data: documentation,
      });
    } catch (error) {
      logger.error({ error }, "Failed to update documentation");
      next(error);
    }
  };

  // DELETE DOCUMENTATION
  public deleteDocumentation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const userId = (request as any).user?.id;

      if (!userId) {
        response.status(401).json({ error: "Unauthorized" });
        return;
      }

      await this.documentationService.deleteDocumentation(id, userId);

      logger.info({ id }, "Documentation deleted successfully");
      response.status(200).json({
        success: true,
        message: "Documentation deleted successfully",
      });
    } catch (error) {
      logger.error({ error }, "Failed to delete documentation");
      next(error);
    }
  };

  // EXPORT DOCUMENTATION
  public exportDocumentation = async (
    request: Request,
    response: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const { id } = request.params;
      const format = (request.query.format as string) || "markdown";
      const userId = (request as any).user?.id;

      if (!userId) {
        response.status(401).json({ error: "Unauthorized" });
        return;
      }

      // Get documentation by ID
      const documentation = await this.documentationService.getDocumentationById(
        id,
        userId
      );

      // Format based on requested format
      if (format === "pdf") {
        const pdfBuffer = await this.formatAsPDF(documentation);
        response.setHeader("Content-Type", "application/pdf");
        response.setHeader(
          "Content-Disposition",
          `attachment; filename="documentation-${id}.pdf"`
        );
        response.status(200).send(pdfBuffer);
        return;
      }

      let content: string;
      let contentType: string;
      let filename: string;

      switch (format) {
        case "markdown":
          content = this.formatAsMarkdown(documentation);
          contentType = "text/markdown";
          filename = `documentation-${id}.md`;
          break;
        case "html":
          content = this.formatAsHTML(documentation);
          contentType = "text/html";
          filename = `documentation-${id}.html`;
          break;
        default:
          content = this.formatAsMarkdown(documentation);
          contentType = "text/markdown";
          filename = `documentation-${id}.md`;
      }

      response.setHeader("Content-Type", contentType);
      response.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}"`
      );
      response.status(200).send(content);
    } catch (error) {
      logger.error({ error }, "Failed to export documentation");
      next(error);
    }
  };

  // FORMAT AS MARKDOWN
  private formatAsMarkdown(doc: any): string {
    let markdown = `# Product Documentation\n\n`;

    if (doc.productOverview) {
      markdown += `## Product Overview\n\n${doc.productOverview}\n\n`;
    }

    if (doc.coreFeatures) {
      markdown += `## Core Features\n\n`;
      for (const feature of doc.coreFeatures) {
        markdown += `### ${feature.name}\n\n`;
        markdown += `${feature.description}\n\n`;
        if (feature.capabilities) {
          markdown += `**Capabilities:**\n`;
          for (const cap of feature.capabilities) {
            markdown += `- ${cap}\n`;
          }
          markdown += `\n`;
        }
      }
    }

    if (doc.technicalArchitecture) {
      markdown += `## Technical Architecture\n\n${doc.technicalArchitecture}\n\n`;
    }

    if (doc.architectureDiagrams) {
      markdown += `## Architecture Diagrams\n\n`;
      for (const diagram of doc.architectureDiagrams) {
        markdown += `### ${diagram.title}\n\n`;
        markdown += `${diagram.description}\n\n`;
        markdown += `\`\`\`mermaid\n${diagram.code}\n\`\`\`\n\n`;
      }
    }

    if (doc.dataModels) {
      markdown += `## Data Models\n\n${doc.dataModels}\n\n`;
    }

    if (doc.apiReference) {
      markdown += `## API Reference\n\n${doc.apiReference}\n\n`;
    }

    if (doc.workflows) {
      markdown += `## Workflows\n\n`;
      for (const workflow of doc.workflows) {
        markdown += `### ${workflow.name}\n\n`;
        markdown += `${workflow.description}\n\n`;
        markdown += `\`\`\`mermaid\n${workflow.diagram}\n\`\`\`\n\n`;
      }
    }

    if (doc.useCases) {
      markdown += `## Use Cases\n\n`;
      for (const useCase of doc.useCases) {
        markdown += `### ${useCase.title}\n\n`;
        markdown += `${useCase.scenario}\n\n`;
      }
    }

    if (doc.techStack) {
      markdown += `## Technology Stack\n\n`;
      for (const category of doc.techStack) {
        markdown += `### ${category.category}\n\n`;
        for (const tech of category.technologies) {
          markdown += `- **${tech.name}**: ${tech.purpose}\n`;
        }
        markdown += `\n`;
      }
    }

    if (doc.securityFeatures) {
      markdown += `## Security Features\n\n${doc.securityFeatures}\n\n`;
    }

    markdown += `\n---\n\n`;
    markdown += `*Generated on ${new Date(
      doc.createdAt
    ).toLocaleDateString()}*\n`;
    markdown += `*Word Count: ${doc.wordCount} | Diagrams: ${doc.diagramCount}*\n`;

    return markdown;
  }

  // FORMAT AS HTML
  private formatAsHTML(doc: any): string {
    let html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${doc.type || "Product Documentation"}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', sans-serif;
      line-height: 1.6;
      color: #333;
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
      background: #ffffff;
    }
    h1 { 
      color: #1a1a1a;
      border-bottom: 3px solid #00E8FF;
      padding-bottom: 10px;
      margin-bottom: 30px;
    }
    h2 { 
      color: #2a2a2a;
      margin-top: 40px;
      margin-bottom: 20px;
      border-bottom: 2px solid #e0e0e0;
      padding-bottom: 8px;
    }
    h3 { 
      color: #3a3a3a;
      margin-top: 30px;
      margin-bottom: 15px;
    }
    h4 { 
      color: #4a4a4a;
      margin-top: 20px;
      margin-bottom: 10px;
    }
    p { margin-bottom: 15px; }
    ul, ol { margin-left: 30px; margin-bottom: 15px; }
    li { margin-bottom: 8px; }
    pre { 
      background: #f5f5f5;
      border: 1px solid #ddd;
      border-radius: 5px;
      padding: 15px;
      overflow-x: auto;
      margin: 15px 0;
    }
    code { 
      background: #f5f5f5;
      padding: 2px 6px;
      border-radius: 3px;
      font-family: 'Courier New', monospace;
      font-size: 0.9em;
    }
    pre code { background: none; padding: 0; }
    strong { color: #1a1a1a; }
    .metadata {
      margin-top: 40px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      color: #666;
      font-size: 0.9em;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin: 20px 0;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 12px;
      text-align: left;
    }
    th {
      background: #f5f5f5;
      font-weight: bold;
    }
  </style>
</head>
<body>
  <h1>${doc.type?.replace(/_/g, " ") || "Product Documentation"}</h1>`;

    if (doc.productOverview) {
      html += `<section><h2>Product Overview</h2><p>${this.escapeHtml(doc.productOverview).replace(/\n/g, "</p><p>")}</p></section>`;
    }

    if (doc.coreFeatures && doc.coreFeatures.length > 0) {
      html += `<section><h2>Core Features</h2>`;
      for (const feature of doc.coreFeatures) {
        html += `<h3>${this.escapeHtml(feature.name)}</h3>`;
        html += `<p>${this.escapeHtml(feature.description)}</p>`;
        if (feature.capabilities && feature.capabilities.length > 0) {
          html += `<p><strong>Capabilities:</strong></p><ul>`;
          for (const cap of feature.capabilities) {
            html += `<li>${this.escapeHtml(cap)}</li>`;
          }
          html += `</ul>`;
        }
      }
      html += `</section>`;
    }

    if (doc.technicalArchitecture) {
      html += `<section><h2>Technical Architecture</h2><p>${this.escapeHtml(doc.technicalArchitecture).replace(/\n/g, "</p><p>")}</p></section>`;
    }

    if (doc.architectureDiagrams && doc.architectureDiagrams.length > 0) {
      html += `<section><h2>Architecture Diagrams</h2>`;
      for (const diagram of doc.architectureDiagrams) {
        html += `<h3>${this.escapeHtml(diagram.title)}</h3>`;
        html += `<p>${this.escapeHtml(diagram.description)}</p>`;
        html += `<pre><code>${this.escapeHtml(diagram.code)}</code></pre>`;
      }
      html += `</section>`;
    }

    if (doc.dataModels) {
      html += `<section><h2>Data Models</h2><pre><code>${this.escapeHtml(doc.dataModels)}</code></pre></section>`;
    }

    if (doc.apiReference) {
      html += `<section><h2>API Reference</h2><pre><code>${this.escapeHtml(doc.apiReference)}</code></pre></section>`;
    }

    if (doc.workflows && doc.workflows.length > 0) {
      html += `<section><h2>Workflows</h2>`;
      for (const workflow of doc.workflows) {
        html += `<h3>${this.escapeHtml(workflow.name)}</h3>`;
        html += `<p>${this.escapeHtml(workflow.description)}</p>`;
        if (workflow.diagram) {
          html += `<pre><code>${this.escapeHtml(workflow.diagram)}</code></pre>`;
        }
      }
      html += `</section>`;
    }

    if (doc.useCases && doc.useCases.length > 0) {
      html += `<section><h2>Use Cases</h2>`;
      for (const useCase of doc.useCases) {
        html += `<h3>${this.escapeHtml(useCase.title)}</h3>`;
        html += `<p>${this.escapeHtml(useCase.scenario)}</p>`;
      }
      html += `</section>`;
    }

    if (doc.techStack) {
      html += `<section><h2>Technology Stack</h2>`;
      if (Array.isArray(doc.techStack)) {
        for (const category of doc.techStack) {
          html += `<h3>${this.escapeHtml(category.category)}</h3><ul>`;
          for (const tech of category.technologies || []) {
            html += `<li><strong>${this.escapeHtml(tech.name)}</strong>: ${this.escapeHtml(tech.purpose)}</li>`;
          }
          html += `</ul>`;
        }
      } else {
        html += `<pre><code>${this.escapeHtml(JSON.stringify(doc.techStack, null, 2))}</code></pre>`;
      }
      html += `</section>`;
    }

    if (doc.securityFeatures) {
      html += `<section><h2>Security Features</h2><p>${this.escapeHtml(doc.securityFeatures).replace(/\n/g, "</p><p>")}</p></section>`;
    }

    html += `<div class="metadata">
      <p><em>Generated on ${new Date(doc.createdAt).toLocaleDateString()}</em></p>
      <p><em>Word Count: ${doc.wordCount} | Diagrams: ${doc.diagramCount}</em></p>
    </div>
</body>
</html>`;

    return html;
  }

  // ESCAPE HTML
  private escapeHtml(text: string): string {
    if (!text) return "";
    return text
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  // FORMAT AS PDF
  private async formatAsPDF(doc: any): Promise<Buffer> {
    try {
      const html = this.formatAsHTML(doc);

      // Launch browser
      const browser = await puppeteer.launch({
        headless: true,
        args: ["--no-sandbox", "--disable-setuid-sandbox"],
      });

      const page = await browser.newPage();

      // Set content and wait for it to load
      await page.setContent(html, {
        waitUntil: "networkidle0",
      });

      // Generate PDF
      const pdfData = await page.pdf({
        format: "A4",
        margin: {
          top: "20mm",
          right: "15mm",
          bottom: "20mm",
          left: "15mm",
        },
        printBackground: true,
      });

      await browser.close();

      logger.info("PDF generated successfully");
      // Convert Uint8Array to Buffer
      return Buffer.from(pdfData);
    } catch (error) {
      logger.error({ error }, "Failed to generate PDF");
      throw new Error("Failed to generate PDF");
    }
  }
}
