import { logger } from './logger';

/**
 * Safely parse JSON with error handling
 */
export function safeJSONParse<T>(jsonString: string, fallback: T): T {
  try {
    return JSON.parse(jsonString) as T;
  } catch (error) {
    logger.warn({ error, jsonString: jsonString.substring(0, 100) }, 'Failed to parse JSON');
    return fallback;
  }
}

/**
 * Safely stringify JSON with error handling
 */
export function safeJSONStringify(obj: any, fallback: string = '{}'): string {
  try {
    return JSON.stringify(obj, null, 2);
  } catch (error) {
    logger.warn({ error }, 'Failed to stringify JSON');
    return fallback;
  }
}

/**
 * Extract JSON from markdown code blocks or plain text
 */
export function extractJSON(text: string): any | null {
  if (!text || typeof text !== 'string') {
    return null;
  }

  // Try to find JSON in code blocks (handles ```json and ```)
  const codeBlockRegex = /```(?:json)?\s*([\s\S]*?)```/g;
  const matches = [...text.matchAll(codeBlockRegex)];
  
  if (matches.length > 0) {
    for (const match of matches) {
      try {
        const cleaned = match[1].trim();
        if (cleaned) {
          return JSON.parse(cleaned);
        }
      } catch {
        continue;
      }
    }
  }

  // Try to find JSON array in text
  const jsonArrayRegex = /\[\s*[\s\S]*\]/;
  const arrayMatch = text.match(jsonArrayRegex);
  if (arrayMatch) {
    try {
      return JSON.parse(arrayMatch[0]);
    } catch {
      // Continue to try other patterns
    }
  }

  // Try to find JSON object in text
  const jsonObjectRegex = /\{[\s\S]*\}/;
  const jsonMatch = text.match(jsonObjectRegex);
  if (jsonMatch) {
    try {
      return JSON.parse(jsonMatch[0]);
    } catch {
      // Continue to try parsing entire text
    }
  }

  // Try parsing entire text
  try {
    const trimmed = text.trim();
    if (trimmed) {
      return JSON.parse(trimmed);
    }
  } catch {
    // Return null if all parsing attempts fail
  }

  return null;
}

