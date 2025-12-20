/**
 * Quality Validator Service
 * Validates and scores architecture generation quality
 */

import { logger } from "./logger";

export interface QualityReport {
  score: number; // 0-10
  wordCount: number;
  issues: string[];
  suggestions: string[];
  passesMinimum: boolean;
}

export class QualityValidatorService {
  private readonly MIN_WORD_COUNT = 1000;
  private readonly RECOMMENDED_WORD_COUNT = 1500;

  /**
   * Validate word count
   */
  validateWordCount(
    text: string,
    minWords: number = this.MIN_WORD_COUNT
  ): {
    count: number;
    passes: boolean;
  } {
    const wordCount = text
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
    return {
      count: wordCount,
      passes: wordCount >= minWords,
    };
  }

  /**
   * Check for generic/vague terms that should be specific
   */
  checkForGenerics(text: string): string[] {
    const genericTerms = [
      { term: "database", suggestion: "PostgreSQL, MongoDB, MySQL, etc." },
      {
        term: "frontend framework",
        suggestion: "React, Vue, Angular, Svelte, etc.",
      },
      {
        term: "backend framework",
        suggestion: "Express, FastAPI, Django, Spring Boot, etc.",
      },
      { term: "cloud provider", suggestion: "AWS, GCP, Azure, etc." },
      { term: "TODO", suggestion: "Complete implementation" },
      { term: "TBD", suggestion: "Specify details" },
      { term: "placeholder", suggestion: "Provide actual content" },
      { term: "coming soon", suggestion: "Provide actual content" },
      { term: "to be determined", suggestion: "Make specific choice" },
    ];

    const found: string[] = [];
    const lowerText = text.toLowerCase();

    for (const { term, suggestion } of genericTerms) {
      if (lowerText.includes(term.toLowerCase())) {
        found.push(`Found "${term}" - should specify: ${suggestion}`);
      }
    }

    return found;
  }

  /**
   * Check for required sections in system architecture
   */
  validateArchitectureSections(text: string): string[] {
    const requiredSections = [
      "architecture",
      "technology",
      "scalability",
      "security",
      "database",
      "deployment",
    ];

    const missing: string[] = [];
    const lowerText = text.toLowerCase();

    for (const section of requiredSections) {
      if (!lowerText.includes(section)) {
        missing.push(`Missing section about: ${section}`);
      }
    }

    return missing;
  }

  /**
   * Validate API routes quality
   */
  validateAPIRoutes(routes: any[]): {
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 10;

    if (!Array.isArray(routes) || routes.length === 0) {
      return { score: 0, issues: ["No API routes generated"] };
    }

    // Check quantity
    if (routes.length < 10) {
      issues.push(
        `Only ${routes.length} endpoints - should have at least 10-15 for comprehensive coverage`
      );
      score -= 2;
    }

    // Check completeness
    let incompleteCount = 0;
    for (const route of routes) {
      if (!route.method || !route.path || !route.description) {
        incompleteCount++;
      }
      if (!route.requestBody && !route.responseBody) {
        incompleteCount++;
      }
    }

    if (incompleteCount > 0) {
      issues.push(
        `${incompleteCount} routes missing required fields (method, path, description, schemas)`
      );
      score -= Math.min(3, incompleteCount);
    }

    // Check for CRUD coverage
    const methods = new Set(routes.map((r) => r.method?.toUpperCase()));
    const expectedMethods = ["GET", "POST", "PUT", "DELETE"];
    const missingMethods = expectedMethods.filter((m) => !methods.has(m));

    if (missingMethods.length > 0) {
      issues.push(`Missing HTTP methods: ${missingMethods.join(", ")}`);
      score -= missingMethods.length;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Validate database schema quality
   */
  validateDatabaseSchema(schema: any): {
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 10;

    if (!schema || !schema.tables || !Array.isArray(schema.tables)) {
      return { score: 0, issues: ["No database schema generated"] };
    }

    // Check table count
    if (schema.tables.length < 5) {
      issues.push(
        `Only ${schema.tables.length} tables - should have at least 5-8 for comprehensive coverage`
      );
      score -= 2;
    }

    // Check table completeness
    let incompleteCount = 0;
    for (const table of schema.tables) {
      if (!table.name || !table.columns || table.columns.length === 0) {
        incompleteCount++;
      }

      // Check for audit fields
      const columnNames = table.columns.map((c: any) => c.name?.toLowerCase());
      if (
        !columnNames.includes("created_at") &&
        !columnNames.includes("createdat")
      ) {
        incompleteCount += 0.5;
      }
    }

    if (incompleteCount > 0) {
      issues.push(
        `${Math.floor(
          incompleteCount
        )} tables incomplete or missing audit fields`
      );
      score -= Math.min(3, Math.floor(incompleteCount));
    }

    // Check for relationships
    if (!schema.relationships || schema.relationships.length === 0) {
      issues.push("No relationships defined between tables");
      score -= 2;
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Validate Mermaid diagrams
   */
  validateMermaidDiagrams(diagrams: any[]): {
    score: number;
    issues: string[];
  } {
    const issues: string[] = [];
    let score = 10;

    if (!Array.isArray(diagrams) || diagrams.length === 0) {
      return { score: 0, issues: ["No diagrams generated"] };
    }

    // Check quantity
    if (diagrams.length < 3) {
      issues.push(
        `Only ${diagrams.length} diagrams - should have at least 3-4 (system, database, sequence)`
      );
      score -= 2;
    }

    // Check diagram validity
    const keywords = [
      "graph",
      "flowchart",
      "sequenceDiagram",
      "erDiagram",
      "classDiagram",
    ];

    for (const diagram of diagrams) {
      if (!diagram.content || typeof diagram.content !== "string") {
        issues.push(`Diagram "${diagram.title || "untitled"}" has no content`);
        score -= 2;
        continue;
      }

      const hasKeyword = keywords.some((kw) => diagram.content.includes(kw));
      if (!hasKeyword) {
        issues.push(
          `Diagram "${
            diagram.title || "untitled"
          }" may have invalid Mermaid syntax`
        );
        score -= 1;
      }
    }

    return { score: Math.max(0, score), issues };
  }

  /**
   * Calculate overall quality score
   */
  calculateQualityScore(architecture: any): QualityReport {
    const issues: string[] = [];
    const suggestions: string[] = [];
    let totalScore = 0;
    let maxScore = 0;

    // 1. System Architecture Text Quality (30 points)
    maxScore += 30;
    if (architecture.systemArchitecture) {
      const wordCheck = this.validateWordCount(
        architecture.systemArchitecture,
        this.MIN_WORD_COUNT
      );

      if (wordCheck.passes) {
        if (wordCheck.count >= this.RECOMMENDED_WORD_COUNT) {
          totalScore += 30;
        } else {
          totalScore += 20;
          suggestions.push(
            `System architecture has ${wordCheck.count} words - aim for ${this.RECOMMENDED_WORD_COUNT}+ for comprehensive coverage`
          );
        }
      } else {
        totalScore += 10;
        issues.push(
          `System architecture too brief (${wordCheck.count} words) - minimum ${this.MIN_WORD_COUNT} words required`
        );
      }

      // Check for generic terms
      const generics = this.checkForGenerics(architecture.systemArchitecture);
      if (generics.length > 0) {
        issues.push(...generics);
        totalScore -= Math.min(10, generics.length * 2);
      }

      // Check for required sections
      const missingSections = this.validateArchitectureSections(
        architecture.systemArchitecture
      );
      if (missingSections.length > 0) {
        issues.push(...missingSections);
        totalScore -= Math.min(10, missingSections.length * 2);
      }
    } else {
      issues.push("System architecture not generated");
    }

    // 2. API Routes Quality (25 points)
    maxScore += 25;
    if (architecture.apiRoutes) {
      const apiValidation = this.validateAPIRoutes(architecture.apiRoutes);
      totalScore += (apiValidation.score / 10) * 25;
      issues.push(...apiValidation.issues);
    } else {
      issues.push("API routes not generated");
    }

    // 3. Database Schema Quality (25 points)
    maxScore += 25;
    if (architecture.databaseSchema) {
      const dbValidation = this.validateDatabaseSchema(
        architecture.databaseSchema
      );
      totalScore += (dbValidation.score / 10) * 25;
      issues.push(...dbValidation.issues);
    } else {
      issues.push("Database schema not generated");
    }

    // 4. Diagrams Quality (20 points)
    maxScore += 20;
    if (architecture.mermaidDiagrams) {
      const diagramValidation = this.validateMermaidDiagrams(
        architecture.mermaidDiagrams
      );
      totalScore += (diagramValidation.score / 10) * 20;
      issues.push(...diagramValidation.issues);
    } else {
      issues.push("Diagrams not generated");
    }

    const finalScore = (totalScore / maxScore) * 10;
    const wordCount = architecture.systemArchitecture
      ? this.validateWordCount(architecture.systemArchitecture).count
      : 0;

    logger.info(
      {
        score: finalScore.toFixed(1),
        wordCount,
        issueCount: issues.length,
      },
      "Quality validation complete"
    );

    return {
      score: Math.round(finalScore * 10) / 10, // Round to 1 decimal
      wordCount,
      issues,
      suggestions,
      passesMinimum: finalScore >= 7.0,
    };
  }

  /**
   * Generate quality report summary
   */
  generateReport(report: QualityReport): string {
    const lines: string[] = [];

    lines.push(`Quality Score: ${report.score}/10`);
    lines.push(`Word Count: ${report.wordCount}`);
    lines.push(
      `Status: ${report.passesMinimum ? "✅ PASS" : "❌ NEEDS IMPROVEMENT"}`
    );

    if (report.issues.length > 0) {
      lines.push(`\nIssues (${report.issues.length}):`);
      report.issues.forEach((issue, i) => {
        lines.push(`  ${i + 1}. ${issue}`);
      });
    }

    if (report.suggestions.length > 0) {
      lines.push(`\nSuggestions (${report.suggestions.length}):`);
      report.suggestions.forEach((suggestion, i) => {
        lines.push(`  ${i + 1}. ${suggestion}`);
      });
    }

    return lines.join("\n");
  }
}