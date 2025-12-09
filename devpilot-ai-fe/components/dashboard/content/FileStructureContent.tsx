"use client";

interface FileStructureContentProps {
  data: any;
}

/**
 * Component for displaying file structure
 */
export function FileStructureContent({ data }: FileStructureContentProps) {
  if (!data || (!data.directories?.length && !data.files?.length)) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <p className="text-white/60 text-sm">
            No file structure generated. The model may have returned invalid
            data.
          </p>
        </div>
      </div>
    );
  }

  const renderDirectory = (directory: any, depth = 0): React.ReactNode => {
    return (
      <div key={directory.path || directory.name}>
        <div
          className="flex items-start gap-2 py-1.5"
          style={{ marginLeft: `${depth * 20}px` }}
        >
          <span className="text-[#00E8FF] mt-0.5 text-lg">📁</span>
          <code className="text-white font-mono text-sm font-semibold">
            {directory.name}
          </code>
        </div>
        {directory.children?.map((child: any) => {
          if (child.children || child.type === "directory") {
            return renderDirectory(child, depth + 1);
          }
          return (
            <div
              key={child.path || child.name}
              className="flex items-start gap-2 py-1"
              style={{ marginLeft: `${(depth + 1) * 20}px` }}
            >
              <span className="text-white/60 mt-0.5">📄</span>
              <code className="text-white font-mono text-sm">{child.name}</code>
              {child.type && (
                <span className="ml-2 text-xs text-white/40 bg-white/5 px-1.5 py-0.5 rounded">
                  {child.type}
                </span>
              )}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-4">
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-semibold text-lg">
            Project Structure
          </h4>
          <code className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded font-mono">
            {data.root || "project"}
          </code>
        </div>

        <div className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 space-y-1 max-h-96 overflow-y-auto">
          {data.directories?.map((dir: any) => renderDirectory(dir))}

          {data.files?.map((file: any) => (
            <div
              key={file.path || file.name}
              className="flex items-start gap-2 py-1"
            >
              <span className="text-white/60 mt-0.5">📄</span>
              <div className="flex-1">
                <code className="text-white font-mono text-sm">
                  {file.name}
                </code>
                {file.type && (
                  <span className="ml-2 text-xs text-white/40 bg-white/5 px-1.5 py-0.5 rounded">
                    {file.type}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
