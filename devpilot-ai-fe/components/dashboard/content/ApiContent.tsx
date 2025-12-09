"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface ApiContentProps {
  data: any[];
}

/**
 * Component for displaying API routes
 */
export function ApiContent({ data }: ApiContentProps) {
  const routes = Array.isArray(data) ? data : [];
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  if (routes.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <h4 className="text-white font-semibold mb-2 text-lg">
            REST API Endpoints
          </h4>
          <p className="text-white/60 text-sm">
            No API routes generated. The model may have returned invalid data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-semibold text-lg">
            REST API Endpoints
          </h4>
          <span className="text-white/40 text-sm">
            {routes.length} endpoints
          </span>
        </div>
        <div className="space-y-3">
          {routes.map((route, i) => (
            <div
              key={i}
              className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 hover:border-[#00E8FF]/30 transition-all group"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-3 flex-1">
                  <span
                    className={`px-3 py-1 rounded-md text-xs font-bold font-mono ${
                      route.method === "GET"
                        ? "bg-green-500/20 text-green-400 border border-green-500/30"
                        : route.method === "POST"
                        ? "bg-blue-500/20 text-blue-400 border border-blue-500/30"
                        : route.method === "PUT"
                        ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                        : route.method === "DELETE"
                        ? "bg-red-500/20 text-red-400 border border-red-500/30"
                        : route.method === "PATCH"
                        ? "bg-purple-500/20 text-purple-400 border border-purple-500/30"
                        : "bg-gray-500/20 text-gray-400 border border-gray-500/30"
                    }`}
                  >
                    {route.method}
                  </span>
                  <code className="text-white font-mono text-sm bg-[#131629] px-2 py-1 rounded">
                    {route.path}
                  </code>
                </div>
                <button
                  onClick={() =>
                    copyToClipboard(`${route.method} ${route.path}`, i)
                  }
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
                >
                  {copiedIndex === i ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/60" />
                  )}
                </button>
              </div>
              <p className="text-white/70 text-sm mb-3 leading-relaxed">
                {route.description}
              </p>

              {(route.requestBody || route.responseBody) && (
                <div className="grid md:grid-cols-2 gap-3 mt-3 pt-3 border-t border-white/5">
                  {route.requestBody && (
                    <div>
                      <div className="text-white/50 text-xs font-semibold mb-1.5 uppercase tracking-wide">
                        Request Body
                      </div>
                      <pre className="text-xs text-white/60 bg-[#131629] p-2 rounded overflow-x-auto font-mono">
                        {JSON.stringify(route.requestBody, null, 2)}
                      </pre>
                    </div>
                  )}
                  {route.responseBody && (
                    <div>
                      <div className="text-white/50 text-xs font-semibold mb-1.5 uppercase tracking-wide">
                        Response Body
                      </div>
                      <pre className="text-xs text-white/60 bg-[#131629] p-2 rounded overflow-x-auto font-mono">
                        {JSON.stringify(route.responseBody, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
