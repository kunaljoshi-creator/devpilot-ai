"use client";

/**
 * GitHub OAuth Callback Page
 * Handles the OAuth callback from GitHub
 */

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { setToken } from "@/lib/api/auth";

export default function GitHubCallbackPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const processCallback = async () => {
      const token = searchParams.get("token");
      const errorParam = searchParams.get("error");

      // Check for errors
      if (errorParam) {
        setError(decodeURIComponent(errorParam));
        setTimeout(() => router.push("/login"), 3000);
        return;
      }

      // Check for token
      if (!token) {
        setError("No authentication token received");
        setTimeout(() => router.push("/login"), 3000);
        return;
      }

      try {
        // Store token
        setToken(token);

        // Redirect to dashboard on success
        router.push("/dashboard");
      } catch (err: any) {
        console.error("GitHub OAuth error:", err);
        setError(err.message || "Failed to authenticate with GitHub");
        setTimeout(() => router.push("/login"), 3000);
      }
    };

    processCallback();
  }, [searchParams, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 p-4">
      <div className="text-center">
        {error ? (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto bg-red-500/10 rounded-full flex items-center justify-center">
              <svg
                className="w-8 h-8 text-red-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Authentication Failed
            </h2>
            <p className="text-gray-400">{error}</p>
            <p className="text-sm text-gray-500">Redirecting to login...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="w-16 h-16 mx-auto">
              <svg
                className="animate-spin h-16 w-16 text-blue-500"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Authenticating with GitHub
            </h2>
            <p className="text-gray-400">
              Please wait while we complete your sign in...
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
