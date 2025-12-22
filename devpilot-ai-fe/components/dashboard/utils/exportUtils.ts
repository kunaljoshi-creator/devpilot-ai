import { ArchitectureResponse } from "@/lib/api/architecture";

/**
 * Generate markdown export from architecture data
 */
export function generateMarkdownExport(data: ArchitectureResponse): string {
  let markdown = "# System Architecture\n\n";
  markdown += `Generated on ${new Date().toLocaleString()}\n\n`;
  markdown += "---\n\n";

  markdown += "## System Architecture Overview\n\n";
  markdown += data.systemArchitecture + "\n\n";
  markdown += "---\n\n";

  markdown += "## API Routes\n\n";
  data.apiRoutes.forEach((route) => {
    markdown += `### ${route.method} ${route.path}\n\n`;
    markdown += `${route.description}\n\n`;
    if (route.requestBody) {
      markdown += "**Request Body:**\n```json\n";
      markdown += JSON.stringify(route.requestBody, null, 2) + "\n```\n\n";
    }
    if (route.responseBody) {
      markdown += "**Response Body:**\n```json\n";
      markdown += JSON.stringify(route.responseBody, null, 2) + "\n```\n\n";
    }
  });
  markdown += "---\n\n";

  markdown += "## Database Schema\n\n";
  data.databaseSchema.tables.forEach((table) => {
    markdown += `### ${table.name}\n\n`;
    markdown += "| Column | Type | Nullable | Primary Key |\n";
    markdown += "|--------|------|----------|-------------|\n";
    table.columns.forEach((col) => {
      markdown += `| ${col.name} | ${col.type} | ${
        col.nullable ? "Yes" : "No"
      } | ${col.primaryKey ? "Yes" : "No"} |\n`;
    });
    markdown += "\n";
  });
  markdown += "---\n\n";

  markdown += "## Mermaid Diagrams\n\n";
  data.mermaidDiagrams.forEach((diagram) => {
    markdown += `### ${diagram.title}\n\n`;
    markdown += "```mermaid\n";
    markdown += diagram.content + "\n";
    markdown += "```\n\n";
  });
  markdown += "---\n\n";

  markdown += "## Generated Code\n\n";
  data.backendCode.forEach((code) => {
    markdown += `### ${code.filePath}\n\n`;
    markdown += `\`\`\`${code.language}\n`;
    markdown += code.content + "\n";
    markdown += "```\n\n";
  });

  return markdown;
}

/**
 * Export architecture data to file
 */
export function exportArchitecture(
  data: ArchitectureResponse,
  format: "markdown" | "json"
): void {
  let content = "";
  let filename = "";
  let mimeType = "";

  if (format === "markdown") {
    content = generateMarkdownExport(data);
    const baseName = data.projectName
      ? data.projectName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      : "architecture";
    filename = `${baseName}-${Date.now()}.md`;
    mimeType = "text/markdown";
  } else {
    content = JSON.stringify(data, null, 2);
    const baseName = data.projectName
      ? data.projectName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "")
      : "architecture";
    filename = `${baseName}-${Date.now()}.json`;
    mimeType = "application/json";
  }

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
