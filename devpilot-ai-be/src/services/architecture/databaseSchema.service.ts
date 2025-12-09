import { generateJSON } from "../llm.service";
import { logger } from "../../utils/logger";
import { DatabaseSchema } from "../../interfaces";
import { SYSTEM_INSTRUCTION } from "./constants";

export class DatabaseSchemaService {
  public async generate(prompt: string): Promise<DatabaseSchema> {
    logger.info("Generating database schema");

    const schemaPrompt = `You are a senior database architect. Design a complete, production-ready database schema for the following requirements:

${prompt}

Design Principles:
1. Create 5-8 core tables covering all major entities and their relationships
2. Follow database normalization best practices (3NF minimum)
3. Use snake_case for all table and column names
4. Table names should be plural (e.g., users, orders, products)
5. Include proper primary keys, foreign keys, and constraints
6. Add indexes for columns that will be frequently queried or used in JOINs
7. Include audit fields (created_at, updated_at, deleted_at for soft deletes where appropriate)
8. Consider data integrity, scalability, and query performance

Schema Requirements:
- Primary keys: Use UUID or BIGINT with auto-increment
- Foreign keys: Explicitly define all relationships with proper CASCADE/RESTRICT rules
- Data types: Choose appropriate types (UUID, VARCHAR, INTEGER, DECIMAL, TIMESTAMP, BOOLEAN, TEXT, JSONB, etc.)
- Constraints: Add NOT NULL, UNIQUE, CHECK constraints where needed
- Indexes: Include both single-column and composite indexes for optimal query performance

For each table, provide:
- Table name (plural, snake_case)
- Purpose/description of the table
- All columns with detailed specifications
- Indexes for performance optimization
- Any unique constraints or check constraints

Return ONLY valid JSON (no markdown, no code blocks, no explanatory text) with this exact structure:

{
  "tables": [
    {
      "name": "users",
      "description": "Stores user account information",
      "columns": [
        {
          "name": "id",
          "type": "UUID",
          "nullable": false,
          "primaryKey": true,
          "defaultValue": "gen_random_uuid()"
        },
        {
          "name": "email",
          "type": "VARCHAR(255)",
          "nullable": false
        },
        {
          "name": "password_hash",
          "type": "VARCHAR(255)",
          "nullable": false
        },
        {
          "name": "created_at",
          "type": "TIMESTAMP",
          "nullable": false,
          "defaultValue": "CURRENT_TIMESTAMP"
        },
        {
          "name": "updated_at",
          "type": "TIMESTAMP",
          "nullable": false,
          "defaultValue": "CURRENT_TIMESTAMP"
        }
      ],
      "indexes": [
        {
          "name": "idx_users_email",
          "columns": ["email"],
          "unique": true
        }
      ],
      "constraints": [
        {
          "name": "chk_users_email_format",
          "type": "CHECK",
          "definition": "email ~* '^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\\\.[A-Z|a-z]{2,}$'"
        }
      ]
    }
  ],
  "relationships": [
    {
      "name": "fk_orders_user_id",
      "from_table": "orders",
      "from_column": "user_id",
      "to_table": "users",
      "to_column": "id",
      "type": "many-to-one",
      "on_delete": "CASCADE",
      "on_update": "CASCADE"
    }
  ]
}

Ensure the schema is complete, consistent, and follows all requirements above.`;

    const result = await generateJSON<DatabaseSchema>(
      schemaPrompt,
      undefined,
      SYSTEM_INSTRUCTION
    );

    // Validation and fallback
    if (
      !result ||
      !Array.isArray(result.tables) ||
      result.tables.length === 0
    ) {
      throw new Error("Failed to generate valid database schema");
    }

    return {
      tables: result.tables,
      relationships: Array.isArray(result.relationships)
        ? result.relationships
        : [],
    };
  }
}
