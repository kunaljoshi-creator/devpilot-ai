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

/**
 * Attempt to fix truncated JSON by closing open brackets, braces, and strings
 */
export function fixTruncatedJSON(jsonString: string): string | null {
  if (!jsonString || typeof jsonString !== 'string') {
    return null;
  }

  try {
    // First, try to parse as-is
    JSON.parse(jsonString);
    return jsonString; // Already valid
  } catch {
    // JSON is invalid, try to fix it
  }

  let fixed = jsonString.trim();
  
  // Count open/close brackets and braces
  let openBrackets = (fixed.match(/\[/g) || []).length;
  let closeBrackets = (fixed.match(/\]/g) || []).length;
  let openBraces = (fixed.match(/\{/g) || []).length;
  let closeBraces = (fixed.match(/\}/g) || []).length;
  
  // Check if we're in the middle of a string (odd number of unescaped quotes)
  // Count unescaped quotes by tracking string state
  let inString = false;
  let escapeNext = false;
  for (let i = 0; i < fixed.length; i++) {
    if (escapeNext) {
      escapeNext = false;
      continue;
    }
    if (fixed[i] === '\\') {
      escapeNext = true;
      continue;
    }
    if (fixed[i] === '"') {
      inString = !inString;
    }
  }
  
  // If we're in a string, close it
  if (inString) {
    // Find where the string started (last opening quote)
    // Just close the string at the end
    fixed += '"';
  }
  
  // Close open brackets
  while (openBrackets > closeBrackets) {
    fixed += ']';
    closeBrackets++;
  }
  
  // Close open braces
  while (openBraces > closeBraces) {
    fixed += '}';
    closeBraces++;
  }
  
  // Try to parse the fixed JSON
  try {
    const parsed = JSON.parse(fixed);
    return fixed;
  } catch {
    // If still invalid, try a more aggressive approach
    // Remove incomplete last item if it's an array
    if (fixed.trim().endsWith(',')) {
      fixed = fixed.slice(0, -1);
    }
    
    // Try to find and remove the last incomplete object/array item
    const lastCommaIndex = fixed.lastIndexOf(',');
    if (lastCommaIndex !== -1) {
      const beforeComma = fixed.substring(0, lastCommaIndex);
      const afterComma = fixed.substring(lastCommaIndex + 1);
      
      // If after comma is incomplete, try removing it
      if (afterComma.trim() && !afterComma.includes('}') && !afterComma.includes(']')) {
        fixed = beforeComma;
        // Re-close brackets/braces
        openBrackets = (fixed.match(/\[/g) || []).length;
        closeBrackets = (fixed.match(/\]/g) || []).length;
        openBraces = (fixed.match(/\{/g) || []).length;
        closeBraces = (fixed.match(/\}/g) || []).length;
        
        while (openBrackets > closeBrackets) {
          fixed += ']';
          closeBrackets++;
        }
        while (openBraces > closeBraces) {
          fixed += '}';
          closeBraces++;
        }
      }
    }
    
    try {
      JSON.parse(fixed);
      return fixed;
    } catch {
      return null;
    }
  }
}

