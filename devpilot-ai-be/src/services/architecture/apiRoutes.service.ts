import { generateJSON, generateText } from "../llm.service";
import { logger } from "../../utils/logger";
import { ApiRoute } from "../../interfaces";
import { SYSTEM_INSTRUCTION } from "./constants";
import { extractJSON, fixTruncatedJSON } from "../../utils/safeJSON";

export class ApiRoutesService {
  /**
   * Generate JSON with higher token limit for large responses
   */
  private async generateJSONWithHigherLimit<T>(
    prompt: string,
    schema?: any,
    systemInstruction?: string
  ): Promise<T> {
    try {
      // Enhanced JSON instruction
      let jsonInstruction = "";
      if (schema) {
        jsonInstruction = `\n\nCRITICAL INSTRUCTIONS:
1. Respond with ONLY valid JSON - no markdown code blocks, no explanations, no text before or after
2. The JSON must match this schema: ${JSON.stringify(schema, null, 2)}
3. Use double quotes for all strings
4. Ensure proper JSON formatting (commas, brackets, etc.)
5. If generating an array, return it directly as a JSON array
6. Do NOT wrap the JSON in markdown code blocks or any other formatting`;
      } else {
        jsonInstruction =
          "\n\nCRITICAL: Respond with ONLY valid JSON. No markdown code blocks, no explanations, no text before or after the JSON.";
      }

      const fullPrompt = `${prompt}${jsonInstruction}`;

      // Use higher maxOutputTokens (16384) for large API route responses
      const response = await generateText(
        fullPrompt,
        systemInstruction ||
          "You are a JSON generator. You ONLY return valid JSON. No explanations, no markdown, just pure JSON.",
        0.2,
        16384 // Increased from default 8192
      );

      // Try to extract JSON from response
      let json = extractJSON(response);

      if (!json) {
        // Try parsing directly after cleaning
        let cleaned = response.trim();
        cleaned = cleaned.replace(/^```(?:json)?\s*/i, "");
        cleaned = cleaned.replace(/```\s*$/, "");
        cleaned = cleaned.trim();

        try {
          json = JSON.parse(cleaned);
        } catch (parseError) {
          // Try to fix truncated JSON
          const fixed = fixTruncatedJSON(cleaned);
          
          if (fixed) {
            try {
              json = JSON.parse(fixed);
              logger.info(
                { originalLength: response.length, fixedLength: fixed.length },
                "Successfully fixed truncated JSON for API routes"
              );
            } catch {
              logger.warn(
                {
                  response: response.substring(0, 500),
                  responseLength: response.length,
                  error: parseError instanceof Error ? parseError.message : "Unknown error",
                },
                "Failed to parse JSON even after fixing attempt"
              );
              throw parseError;
            }
          } else {
            throw parseError;
          }
        }
      }

      // Validate that arrays are actually arrays
      if (schema?.type === "array" && !Array.isArray(json)) {
        logger.warn("Expected array but got object, returning empty array");
        return [] as T;
      }

      return json as T;
    } catch (error: any) {
      logger.error({ error }, "Failed to generate JSON with higher limit");
      throw error;
    }
  }
  public async generate(prompt: string): Promise<ApiRoute[]> {
    logger.info("Generating API routes specification");

    const apiPrompt = `You are a senior API architect. Design a comprehensive, production-ready REST API specification for the following requirements:

${prompt}

API Design Principles:
1. Follow RESTful conventions and best practices
2. Use proper HTTP methods semantically (GET for reads, POST for creates, PUT/PATCH for updates, DELETE for removals)
3. Use clear, hierarchical URL patterns (e.g., /api/v1/resources/:id/sub-resources)
4. Include proper versioning (e.g., /api/v1/)
5. Provide consistent response formats across all endpoints
6. Include proper HTTP status codes (200, 201, 400, 401, 404, 500, etc.)
7. Design for security, scalability, and maintainability

Endpoint Requirements:
- Generate 12-20 endpoints covering ALL major functionality
- Include complete CRUD operations for each main entity
- Add authentication/authorization endpoints (login, logout, refresh token, register)
- Include list/search endpoints with filtering, sorting, and pagination
- Add relationship endpoints (e.g., /users/:id/orders)
- Include bulk operations where appropriate (e.g., bulk delete, bulk update)
- Add health check and utility endpoints

For each endpoint, provide complete specifications:

1. **Method**: GET, POST, PUT, PATCH, or DELETE
2. **Path**: Full endpoint path with proper RESTful structure
3. **Description**: Clear explanation of what the endpoint does, including business logic
4. **Authentication**: Specify if authentication is required (true/false)
5. **Rate Limiting**: Specify rate limit if applicable (e.g., 100 requests per hour)
6. **Path Parameters**: URL parameters (e.g., :id, :userId)
7. **Query Parameters**: URL query strings for filtering, sorting, pagination
8. **Request Body**: Complete schema with all fields, types, validation rules
9. **Response Body**: Complete schema for success response with proper status codes
10. **Error Responses**: Common error scenarios with status codes

Return ONLY valid JSON (no markdown, no code blocks, no explanatory text) as an array with this exact structure:

[
  {
    "method": "POST",
    "path": "/api/v1/auth/register",
    "description": "Register a new user account. Validates email uniqueness, password strength (min 8 chars, 1 uppercase, 1 number, 1 special char). Sends verification email. Returns JWT access token and refresh token.",
    "authentication": false,
    "rateLimit": {
      "maxRequests": 5,
      "windowMs": 3600000
    },
    "requestBody": {
      "type": "object",
      "properties": {
        "email": {
          "type": "string",
          "required": true,
          "description": "Valid email address",
          "example": "user@example.com"
        },
        "password": {
          "type": "string",
          "required": true,
          "description": "Password (min 8 chars, must include uppercase, number, special char)",
          "example": "SecurePass123!"
        },
        "name": {
          "type": "string",
          "required": true,
          "description": "Full name of the user",
          "example": "John Doe"
        },
        "role": {
          "type": "string",
          "required": false,
          "description": "User role (default: 'user')",
          "example": "user"
        }
      }
    },
    "responseBody": {
      "successCode": 201,
      "errorCodes": [400, 409, 500],
      "schema": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "description": "Operation success status",
            "example": true
          },
          "message": {
            "type": "string",
            "description": "Success message",
            "example": "User registered successfully"
          },
          "data": {
            "type": "object",
            "description": "User data and tokens",
            "example": {
              "user": {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "email": "user@example.com",
                "name": "John Doe",
                "role": "user",
                "createdAt": "2024-01-15T10:30:00Z"
              },
              "tokens": {
                "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
                "expiresIn": 3600
              }
            }
          }
        }
      }
    },
    "queryParams": {},
    "pathParams": {}
  },
  {
    "method": "GET",
    "path": "/api/v1/users",
    "description": "Retrieve paginated list of users with optional filtering and sorting. Supports search by name/email, filter by role, and sort by any field. Requires admin authentication.",
    "authentication": true,
    "rateLimit": {
      "maxRequests": 100,
      "windowMs": 60000
    },
    "requestBody": null,
    "responseBody": {
      "successCode": 200,
      "errorCodes": [401, 403, 500],
      "schema": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "data": {
            "type": "array",
            "description": "Array of user objects",
            "example": [
              {
                "id": "550e8400-e29b-41d4-a716-446655440000",
                "email": "user@example.com",
                "name": "John Doe",
                "role": "user",
                "createdAt": "2024-01-15T10:30:00Z"
              }
            ]
          },
          "pagination": {
            "type": "object",
            "description": "Pagination metadata",
            "example": {
              "total": 150,
              "page": 1,
              "limit": 20,
              "totalPages": 8,
              "hasNext": true,
              "hasPrev": false
            }
          }
        }
      }
    },
    "queryParams": {
      "page": {
        "type": "number",
        "required": false,
        "description": "Page number (default: 1)",
        "example": 1
      },
      "limit": {
        "type": "number",
        "required": false,
        "description": "Items per page (default: 20, max: 100)",
        "example": 20
      },
      "search": {
        "type": "string",
        "required": false,
        "description": "Search by name or email",
        "example": "john"
      },
      "role": {
        "type": "string",
        "required": false,
        "description": "Filter by user role",
        "example": "admin"
      },
      "sortBy": {
        "type": "string",
        "required": false,
        "description": "Field to sort by",
        "example": "createdAt"
      },
      "sortOrder": {
        "type": "string",
        "required": false,
        "description": "Sort order (asc or desc)",
        "example": "desc"
      }
    },
    "pathParams": {}
  },
  {
    "method": "GET",
    "path": "/api/v1/users/:id",
    "description": "Retrieve detailed information for a specific user by ID. Returns full user profile including related data. Requires authentication.",
    "authentication": true,
    "rateLimit": {
      "maxRequests": 200,
      "windowMs": 60000
    },
    "requestBody": null,
    "responseBody": {
      "successCode": 200,
      "errorCodes": [401, 404, 500],
      "schema": {
        "type": "object",
        "properties": {
          "success": {
            "type": "boolean",
            "example": true
          },
          "data": {
            "type": "object",
            "description": "User object with full details",
            "example": {
              "id": "550e8400-e29b-41d4-a716-446655440000",
              "email": "user@example.com",
              "name": "John Doe",
              "role": "user",
              "createdAt": "2024-01-15T10:30:00Z",
              "updatedAt": "2024-01-20T15:45:00Z"
            }
          }
        }
      }
    },
    "queryParams": {},
    "pathParams": {
      "id": {
        "type": "string",
        "description": "User UUID",
        "example": "550e8400-e29b-41d4-a716-446655440000"
      }
    }
  }
]

Generate a complete, production-ready API specification covering all functionality. Include authentication endpoints, CRUD operations for all entities, list/search endpoints with pagination, and any special business logic endpoints.`;

    // Use higher maxOutputTokens for API routes since they can be very large
    const result = await this.generateJSONWithHigherLimit<ApiRoute[]>(
      apiPrompt,
      {
        type: "array",
        items: {
          type: "object",
          properties: {
            method: { type: "string" },
            path: { type: "string" },
            description: { type: "string" },
            authentication: { type: "boolean" },
            rateLimit: {
              type: "object",
              properties: {
                maxRequests: { type: "number" },
                windowMs: { type: "number" },
              },
            },
            requestBody: { type: ["object", "null"] },
            responseBody: { type: "object" },
            queryParams: { type: "object" },
            pathParams: { type: "object" },
          },
          required: ["method", "path", "description"],
        },
      },
      SYSTEM_INSTRUCTION
    );

    // Validation and error handling
    if (!Array.isArray(result)) {
      logger.error({ resultType: typeof result }, "Failed to generate valid API routes - result is not an array");
      throw new Error(
        "API route generation failed - received invalid response (expected array)"
      );
    }

    if (result.length === 0) {
      logger.warn("Received empty API routes array, this might indicate truncation");
      // Don't throw error immediately, let validation continue to see if we can salvage partial data
    }

    // Validate each route has minimum required fields
    const validRoutes = result.filter(
      (route) =>
        route.method &&
        route.path &&
        route.description &&
        ["GET", "POST", "PUT", "PATCH", "DELETE"].includes(
          route.method.toUpperCase()
        )
    );

    if (validRoutes.length === 0) {
      throw new Error("No valid API routes generated");
    }

    logger.info(`Successfully generated ${validRoutes.length} API routes`);
    return validRoutes;
  }
}
