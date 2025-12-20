/**
 * Authentication API Client
 * Handles all authentication-related API calls
 */

import {
  User,
  LoginCredentials,
  RegisterData,
  AuthResponse,
  UpdateProfileData,
  ChangePasswordData,
} from "../types/auth";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";
const TOKEN_KEY = "devpilot_auth_token";

/**
 * Get stored authentication token
 */
export const getToken = (): string | null => {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * Store authentication token
 */
export const setToken = (token: string): void => {
  if (typeof window === "undefined") return;
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * Remove authentication token
 */
export const removeToken = (): void => {
  if (typeof window === "undefined") return;
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * Create headers with authentication token
 */
const getHeaders = (): HeadersInit => {
  const headers: HeadersInit = {
    "Content-Type": "application/json",
  };

  const token = getToken();
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  return headers;
};

/**
 * Handle API response
 */
async function handleResponse<T>(response: Response): Promise<T> {
  const data = await response.json();

  if (!response.ok) {
    throw {
      success: false,
      message: data.message || "An error occurred",
      errors: data.errors,
      status: response.status,
    };
  }

  return data;
}

/**
 * Register a new user
 */
export async function register(data: RegisterData): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/auth/register`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  const result = await handleResponse<any>(response);

  // Store token after successful registration
  if (result.token) {
    setToken(result.token);
  }

  return {
    success: true,
    message: result.message,
    data: {
      token: result.token,
      user: result.user,
    },
  };
}

/**
 * Login with email and password
 */
export async function login(
  credentials: LoginCredentials
): Promise<AuthResponse> {
  const response = await fetch(`${API_URL}/api/auth/login`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(credentials),
  });

  const result = await handleResponse<any>(response);

  // Store token after successful login
  if (result.token) {
    setToken(result.token);
  }

  return {
    success: true,
    message: result.message,
    data: {
      token: result.token,
      user: result.user,
    },
  };
}

/**
 * Get current authenticated user
 */
export async function getCurrentUser(): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/me`, {
    method: "GET",
    headers: getHeaders(),
  });

  const result = await handleResponse<{ success: boolean; data: User }>(
    response
  );
  return result.data;
}

/**
 * Logout current user
 */
export async function logout(): Promise<void> {
  try {
    await fetch(`${API_URL}/api/auth/logout`, {
      method: "POST",
      headers: getHeaders(),
    });
  } finally {
    // Always remove token, even if API call fails
    removeToken();
  }
}

/**
 * Update user profile
 */
export async function updateProfile(data: UpdateProfileData): Promise<User> {
  const response = await fetch(`${API_URL}/api/auth/profile`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  const result = await handleResponse<{ success: boolean; data: User }>(
    response
  );
  return result.data;
}

/**
 * Change password
 */
export async function changePassword(data: ChangePasswordData): Promise<void> {
  const response = await fetch(`${API_URL}/api/auth/forgot-password`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(data),
  });

  await handleResponse<{ success: boolean; message: string }>(response);
}

/**
 * Initiate GitHub OAuth flow
 */
export function initiateGitHubOAuth(): void {
  const clientId = process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  const redirectUri = `${apiUrl}/api/auth/github/callback`;
  const scope = "read:user user:email";

  const githubAuthUrl = `https://github.com/login/oauth/authorize?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}`;

  window.location.href = githubAuthUrl;
}

/**
 * Handle GitHub OAuth callback
 */
export async function handleGitHubCallback(
  code: string
): Promise<AuthResponse> {
  const response = await fetch(
    `${API_URL}/api/auth/github/callback?code=${code}`,
    {
      method: "GET",
      headers: getHeaders(),
    }
  );

  const result = await handleResponse<AuthResponse>(response);

  // Store token after successful OAuth
  if (result.data.token) {
    setToken(result.data.token);
  }

  return result;
}
