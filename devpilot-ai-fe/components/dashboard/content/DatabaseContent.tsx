"use client";

import { Database } from "lucide-react";

interface DatabaseContentProps {
  data: any;
}

/**
 * Component for displaying database schema
 */
export function DatabaseContent({ data }: DatabaseContentProps) {
  const tables = Array.isArray(data?.tables) ? data.tables : [];
  const relationships = Array.isArray(data?.relationships)
    ? data.relationships
    : [];

  if (tables.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <h4 className="text-white font-semibold mb-4 text-lg">
            Database Schema
          </h4>
          <p className="text-white/60 text-sm">
            No database schema generated. The model may have returned invalid
            data.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h4 className="text-white font-semibold text-lg">Database Schema</h4>
          <div className="flex gap-4 text-sm">
            <span className="text-white/40">{tables.length} tables</span>
            {relationships.length > 0 && (
              <span className="text-white/40">
                {relationships.length} relationships
              </span>
            )}
          </div>
        </div>

        <div className="space-y-4 mb-6">
          {tables.map((table: any, i: number) => (
            <div
              key={i}
              className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 hover:border-[#00E8FF]/30 transition-all"
            >
              <div className="flex items-center gap-2 mb-3">
                <Database className="w-4 h-4 text-[#00E8FF]" />
                <h5 className="text-white font-semibold text-base font-mono">
                  {table.name}
                </h5>
                {table.indexes && table.indexes.length > 0 && (
                  <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded">
                    {table.indexes.length} index
                    {table.indexes.length !== 1 ? "es" : ""}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {table.columns?.map((col: any, j: number) => (
                  <div
                    key={j}
                    className="flex items-center gap-3 text-sm bg-[#131629] p-2 rounded"
                  >
                    <code className="text-white font-mono flex-1">
                      {col.name}
                    </code>
                    <span className="text-[#00E8FF] font-mono text-xs">
                      {col.type}
                    </span>
                    <div className="flex gap-2">
                      {col.primaryKey && (
                        <span className="px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded font-semibold">
                          PK
                        </span>
                      )}
                      {col.nullable === false && (
                        <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 text-xs rounded">
                          NOT NULL
                        </span>
                      )}
                      {col.foreignKey && (
                        <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">
                          FK
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {relationships.length > 0 && (
          <div className="border-t border-white/10 pt-4">
            <h5 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">
              Relationships
            </h5>
            <div className="space-y-2">
              {relationships.map((rel: any, i: number) => (
                <div
                  key={i}
                  className="flex items-center gap-2 text-sm text-white/70 bg-[#0A0E27] p-2 rounded"
                >
                  <span className="font-mono text-white">{rel.from}</span>
                  <span className="text-[#00E8FF]">→</span>
                  <span className="font-mono text-white">{rel.to}</span>
                  <span className="ml-auto text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded">
                    {rel.type}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
