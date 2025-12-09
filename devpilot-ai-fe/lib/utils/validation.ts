/**
 * Validation Utilities
 * Frontend validation matching backend schemas
 */

export interface ValidationResult {
  isValid: boolean;
  errors: string[];
}

/**
 * Validate email format
 */
export function validateEmail(email: string): ValidationResult {
  const errors: string[] = [];

  if (!email) {
    errors.push("Email is required");
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("Invalid email format");
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Validate password strength
 * Must match backend requirements:
 * - At least 8 characters
 * - At least one uppercase letter
 * - At least one lowercase letter
 * - At least one number
 */
export function validatePassword(password: string): ValidationResult {
  const errors: string[] = [];

  if (!password) {
    errors.push("Password is required");
  } else {
    if (password.length < 8) {
      errors.push("Password must be at least 8 characters");
    }
    if (!/[A-Z]/.test(password)) {
      errors.push("Password must contain at least one uppercase letter");
    }
    if (!/[a-z]/.test(password)) {
      errors.push("Password must contain at least one lowercase letter");
    }
    if (!/[0-9]/.test(password)) {
      errors.push("Password must contain at least one number");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Get password strength level
 */
export function getPasswordStrength(password: string): {
  level: "weak" | "medium" | "strong" | "very-strong";
  score: number;
  label: string;
  color: string;
} {
  let score = 0;

  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  if (score <= 2) {
    return { level: "weak", score, label: "Weak", color: "#FF6B6B" };
  } else if (score <= 4) {
    return { level: "medium", score, label: "Medium", color: "#FFB84D" };
  } else if (score <= 5) {
    return { level: "strong", score, label: "Strong", color: "#50C878" };
  } else {
    return {
      level: "very-strong",
      score,
      label: "Very Strong",
      color: "#00E676",
    };
  }
}

/**
 * Validate name
 */
export function validateName(name: string): ValidationResult {
  const errors: string[] = [];

  if (!name) {
    errors.push("Name is required");
  } else {
    if (name.trim().length < 2) {
      errors.push("Name must be at least 2 characters");
    }
    if (name.trim().length > 100) {
      errors.push("Name must not exceed 100 characters");
    }
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

/**
 * Format validation errors for display
 */
export function formatValidationErrors(
  errors: Array<{ field: string; message: string }>
): Record<string, string> {
  const formatted: Record<string, string> = {};

  errors.forEach((error) => {
    formatted[error.field] = error.message;
  });

  return formatted;
}
