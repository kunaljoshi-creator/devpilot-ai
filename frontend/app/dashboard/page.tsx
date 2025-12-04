'use client'

import { useState, useEffect } from 'react'
import { Home, Code, GitBranch, MessageSquare, FolderKanban, Settings, User, Moon, Sun, Sparkles, ChevronDown, ChevronUp, Database, Route, FileCode, Network, Loader2, AlertCircle, Copy, Check, Download, Save, Share2, Zap, ZapOff } from 'lucide-react'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter'
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism'
import { generateArchitecture, ArchitectureResponse } from '@/lib/api/architecture'
import { streamArchitecture, StreamingCallbacks } from '@/lib/api/architectureStreaming'
import { showToast } from '@/components/ui/Toast'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { MermaidDiagram } from '@/components/ui/MermaidDiagram'

export default function Dashboard() {
  const [darkMode, setDarkMode] = useState(true)
  const [prompt, setPrompt] = useState('')
  const [outputMode, setOutputMode] = useState<'prompt' | 'output'>('prompt')
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['architecture', 'api', 'database', 'diagrams', 'structure', 'code']))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [architectureData, setArchitectureData] = useState<ArchitectureResponse | null>(null)
  const [useStreaming, setUseStreaming] = useState(true)
  const [streamingProgress, setStreamingProgress] = useState(0)
  const [streamingMessage, setStreamingMessage] = useState('')

  // Check for prompt from URL params
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search)
      const urlPrompt = params.get('prompt')
      if (urlPrompt) {
        setPrompt(decodeURIComponent(urlPrompt))
      }
    }
  }, [])

  const toggleSection = (section: string) => {
    const newSet = new Set(expandedSections)
    if (newSet.has(section)) {
      newSet.delete(section)
    } else {
      newSet.add(section)
    }
    setExpandedSections(newSet)
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      showToast('Please enter a prompt', 'warning')
      setError('Please enter a prompt')
      return
    }

    setLoading(true)
    setError(null)
    setOutputMode('output')
    setStreamingProgress(0)
    setStreamingMessage('')
    
    // Initialize empty architecture data for streaming
    const initialData: ArchitectureResponse = {
      systemArchitecture: '',
      apiRoutes: [],
      databaseSchema: { tables: [], relationships: [] },
      mermaidDiagrams: [],
      fileStructure: { root: 'project', directories: [], files: [] },
      backendCode: [],
    }
    setArchitectureData(initialData)

    if (useStreaming) {
      // Use streaming mode
      showToast('Starting streaming generation...', 'info')
      
      const callbacks: StreamingCallbacks = {
        onSystemArchitecture: (data: string) => {
          setArchitectureData(prev => prev ? { ...prev, systemArchitecture: data } : initialData)
        },
        onApiRoutes: (data: any[]) => {
          setArchitectureData(prev => prev ? { ...prev, apiRoutes: data } : initialData)
        },
        onDatabaseSchema: (data: any) => {
          setArchitectureData(prev => prev ? { ...prev, databaseSchema: data } : initialData)
        },
        onMermaidDiagrams: (data: any[]) => {
          setArchitectureData(prev => prev ? { ...prev, mermaidDiagrams: data } : initialData)
        },
        onFileStructure: (data: any) => {
          setArchitectureData(prev => prev ? { ...prev, fileStructure: data } : initialData)
        },
        onBackendCode: (data: any[]) => {
          setArchitectureData(prev => prev ? { ...prev, backendCode: data } : initialData)
        },
        onProgress: (progress: number, message?: string) => {
          setStreamingProgress(progress)
          setStreamingMessage(message || '')
        },
        onError: (message: string) => {
          setError(message)
          showToast(message, 'error')
          setLoading(false)
        },
        onComplete: (fullResponse: ArchitectureResponse) => {
          setArchitectureData(fullResponse)
          setStreamingProgress(100)
          setStreamingMessage('Complete!')
          showToast('Architecture generated successfully!', 'success')
          setLoading(false)
        },
      }

      try {
        await streamArchitecture({ prompt }, callbacks)
      } catch (err: any) {
        const errorMessage = err.message || 'Failed to stream architecture'
        setError(errorMessage)
        showToast(errorMessage, 'error')
        setOutputMode('prompt')
        setLoading(false)
      }
    } else {
      // Use non-streaming mode
      showToast('Generating architecture...', 'info')

      try {
        const result = await generateArchitecture({ prompt })
        setArchitectureData(result)
        showToast('Architecture generated successfully!', 'success')
      } catch (err: any) {
        const errorMessage = err.message || 'Failed to generate architecture'
        setError(errorMessage)
        showToast(errorMessage, 'error')
        setOutputMode('prompt')
      } finally {
        setLoading(false)
      }
    }
  }

  const handleExport = (format: 'markdown' | 'json') => {
    if (!architectureData) {
      showToast('No architecture data to export', 'warning')
      return
    }

    try {
      let content = ''
      let filename = ''
      let mimeType = ''

      if (format === 'markdown') {
        content = generateMarkdownExport(architectureData)
        filename = `architecture-${Date.now()}.md`
        mimeType = 'text/markdown'
      } else {
        content = JSON.stringify(architectureData, null, 2)
        filename = `architecture-${Date.now()}.json`
        mimeType = 'application/json'
      }

      const blob = new Blob([content], { type: mimeType })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = filename
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)

      showToast(`Exported as ${format.toUpperCase()}`, 'success')
    } catch (err: any) {
      showToast('Failed to export', 'error')
    }
  }

  const generateMarkdownExport = (data: ArchitectureResponse): string => {
    let markdown = '# System Architecture\n\n'
    markdown += `Generated on ${new Date().toLocaleString()}\n\n`
    markdown += '---\n\n'
    
    markdown += '## System Architecture Overview\n\n'
    markdown += data.systemArchitecture + '\n\n'
    markdown += '---\n\n'

    markdown += '## API Routes\n\n'
    data.apiRoutes.forEach((route) => {
      markdown += `### ${route.method} ${route.path}\n\n`
      markdown += `${route.description}\n\n`
      if (route.requestBody) {
        markdown += '**Request Body:**\n```json\n'
        markdown += JSON.stringify(route.requestBody, null, 2) + '\n```\n\n'
      }
      if (route.responseBody) {
        markdown += '**Response Body:**\n```json\n'
        markdown += JSON.stringify(route.responseBody, null, 2) + '\n```\n\n'
      }
    })
    markdown += '---\n\n'

    markdown += '## Database Schema\n\n'
    data.databaseSchema.tables.forEach((table) => {
      markdown += `### ${table.name}\n\n`
      markdown += '| Column | Type | Nullable | Primary Key |\n'
      markdown += '|--------|------|----------|-------------|\n'
      table.columns.forEach((col) => {
        markdown += `| ${col.name} | ${col.type} | ${col.nullable ? 'Yes' : 'No'} | ${col.primaryKey ? 'Yes' : 'No'} |\n`
      })
      markdown += '\n'
    })
    markdown += '---\n\n'

    markdown += '## Mermaid Diagrams\n\n'
    data.mermaidDiagrams.forEach((diagram) => {
      markdown += `### ${diagram.title}\n\n`
      markdown += '```mermaid\n'
      markdown += diagram.content + '\n'
      markdown += '```\n\n'
    })
    markdown += '---\n\n'

    markdown += '## Generated Code\n\n'
    data.backendCode.forEach((code) => {
      markdown += `### ${code.filePath}\n\n`
      markdown += `\`\`\`${code.language}\n`
      markdown += code.content + '\n'
      markdown += '```\n\n'
    })

    return markdown
  }

  const handleCopyAll = () => {
    if (!architectureData) {
      showToast('No architecture data to copy', 'warning')
      return
    }

    const markdown = generateMarkdownExport(architectureData)
    navigator.clipboard.writeText(markdown)
    showToast('Architecture copied to clipboard', 'success')
  }

  return (
    <div className="min-h-screen bg-[#0A0E27] flex">
      {/* Sidebar */}
      <aside className="w-20 glass-strong border-r border-white/10 flex flex-col items-center py-6">
        <Link href="/"><NavIcon icon={<Home />} label="Home" /></Link>
        <NavIcon icon={<Code />} label="Generate Architecture" active />
        <Link href="/repo-analyzer"><NavIcon icon={<GitBranch />} label="Repo Analyzer" /></Link>
        <Link href="/rag-qa"><NavIcon icon={<MessageSquare />} label="RAG Q&A" /></Link>
        <NavIcon icon={<FolderKanban />} label="Projects" />
        <div className="mt-auto">
          <Link href="/settings"><NavIcon icon={<Settings />} label="Settings" /></Link>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="glass-strong border-b border-white/10 px-6 py-4 flex items-center justify-between">
          <h1 className="text-2xl font-bold gradient-text">DevPilot AI</h1>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
              <Sparkles className="w-4 h-4 text-[#00E8FF]" />
              <span className="text-sm text-white">1,234 Credits</span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 glass rounded-lg hover:bg-white/5 transition-all"
            >
              {darkMode ? <Moon className="w-5 h-5 text-white" /> : <Sun className="w-5 h-5 text-white" />}
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>
        </header>

        {/* Workspace */}
        <main className="flex-1 p-8 overflow-y-auto">
          {outputMode === 'prompt' ? (
            <PromptMode 
              prompt={prompt} 
              setPrompt={setPrompt} 
              onGenerate={handleGenerate}
              loading={loading}
              error={error}
              useStreaming={useStreaming}
              setUseStreaming={setUseStreaming}
            />
          ) : (
            <OutputMode 
              expandedSections={expandedSections} 
              toggleSection={toggleSection}
              architectureData={architectureData}
              loading={loading}
              error={error}
              onExport={handleExport}
              onCopyAll={handleCopyAll}
              streamingProgress={streamingProgress}
              streamingMessage={streamingMessage}
              useStreaming={useStreaming}
            />
          )}
        </main>
      </div>
    </div>
  )
}

function NavIcon({ icon, label, active = false, href }: { icon: React.ReactNode, label: string, active?: boolean, href?: string }) {
  const content = (
    <div className="relative group mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
        active 
          ? 'bg-gradient-to-br from-[#00E8FF] to-[#9D6CFF] text-white shadow-neon-cyan' 
          : 'glass text-white/60 hover:text-white hover:bg-white/5'
      }`}>
        {icon}
      </div>
      <div className="absolute left-full ml-4 top-1/2 -translate-y-1/2 px-3 py-1 glass rounded-lg text-sm text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap">
        {label}
      </div>
    </div>
  )

  if (href) {
    return <Link href={href}>{content}</Link>
  }
  return content
}

function PromptMode({ 
  prompt, 
  setPrompt, 
  onGenerate, 
  loading, 
  error,
  useStreaming,
  setUseStreaming
}: { 
  prompt: string
  setPrompt: (s: string) => void
  onGenerate: () => void
  loading: boolean
  error: string | null
  useStreaming: boolean
  setUseStreaming: (value: boolean) => void
}) {
  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">Generate Architecture</h2>
        <p className="text-white/60">Describe your system and let AI build the complete architecture</p>
      </div>

      {error && (
        <div className="mb-6 glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <p className="text-red-400">{error}</p>
        </div>
      )}

      <div className="glass-strong rounded-2xl p-8 border border-white/10">
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="E.g., Build a microservices e-commerce platform with user authentication, product catalog, order management, and payment processing..."
          className="w-full h-64 bg-transparent text-white placeholder:text-white/40 text-lg outline-none resize-none mb-6"
          disabled={loading}
        />
        
        {/* Streaming Toggle */}
        <div className="mb-6 flex items-center justify-between p-4 glass rounded-lg border border-white/10">
          <div className="flex items-center gap-3">
            {useStreaming ? (
              <Zap className="w-5 h-5 text-[#00E8FF]" />
            ) : (
              <ZapOff className="w-5 h-5 text-white/60" />
            )}
            <div>
              <div className="text-white font-semibold text-sm">Streaming Mode</div>
              <div className="text-white/60 text-xs">
                {useStreaming ? 'Real-time updates as AI generates' : 'Wait for complete response'}
              </div>
            </div>
          </div>
          <button
            onClick={() => setUseStreaming(!useStreaming)}
            disabled={loading}
            className={`relative w-14 h-8 rounded-full transition-all ${
              useStreaming ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]' : 'bg-white/20'
            } disabled:opacity-50`}
          >
            <div
              className={`absolute top-1 left-1 w-6 h-6 bg-white rounded-full transition-transform ${
                useStreaming ? 'translate-x-6' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        <button
          onClick={onGenerate}
          disabled={loading || !prompt.trim()}
          className="w-full py-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-[1.02] ripple disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              {useStreaming ? 'Streaming Architecture...' : 'Generating Architecture...'}
            </>
          ) : (
            <>
              {useStreaming && <Zap className="w-5 h-5" />}
              Generate Architecture
            </>
          )}
        </button>
      </div>
    </div>
  )
}

function OutputMode({ 
  expandedSections, 
  toggleSection,
  architectureData,
  loading,
  error,
  onExport,
  onCopyAll,
  streamingProgress,
  streamingMessage,
  useStreaming
}: { 
  expandedSections: Set<string>
  toggleSection: (s: string) => void
  architectureData: ArchitectureResponse | null
  loading: boolean
  error: string | null
  onExport: (format: 'markdown' | 'json') => void
  onCopyAll: () => void
  streamingProgress: number
  streamingMessage: string
  useStreaming: boolean
}) {
  if (loading && useStreaming && streamingProgress === 0) {
    return (
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
          <p className="text-white/60">Starting streaming generation...</p>
        </div>
      </div>
    )
  }

  if (loading && !useStreaming) {
    return (
      <div className="max-w-6xl mx-auto flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-[#00E8FF] animate-spin mx-auto mb-4" />
          <p className="text-white/60">Generating your architecture...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="glass-strong rounded-xl p-8 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
          <AlertCircle className="w-8 h-8 text-red-500 flex-shrink-0" />
          <div>
            <h3 className="text-xl font-bold text-red-400 mb-2">Error</h3>
            <p className="text-red-300">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (!architectureData) {
    return null
  }

  const sections = [
    { 
      id: 'architecture', 
      icon: <Network />, 
      title: 'System Architecture', 
      content: <ArchitectureContent data={architectureData.systemArchitecture} />
    },
    { 
      id: 'api', 
      icon: <Route />, 
      title: 'API Routes', 
      content: <ApiContent data={architectureData.apiRoutes} />
    },
    { 
      id: 'database', 
      icon: <Database />, 
      title: 'Database Schema', 
      content: <DatabaseContent data={architectureData.databaseSchema} />
    },
    { 
      id: 'diagrams', 
      icon: <FileCode />, 
      title: 'Mermaid Diagrams', 
      content: <DiagramsContent data={architectureData.mermaidDiagrams} />
    },
    { 
      id: 'structure', 
      icon: <FolderKanban />, 
      title: 'File Structure', 
      content: <FileStructureContent data={architectureData.fileStructure} />
    },
    { 
      id: 'code', 
      icon: <Code />, 
      title: 'Generated Backend Code', 
      content: <CodeContent data={architectureData.backendCode} />
    },
  ]

  return (
    <div className="max-w-6xl mx-auto">
      {/* Streaming Progress Bar */}
      {loading && useStreaming && streamingProgress > 0 && (
        <div className="mb-6 glass-strong rounded-xl p-4 border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-[#00E8FF]" />
              <span className="text-white font-semibold text-sm">Streaming Progress</span>
            </div>
            <span className="text-white/60 text-sm">{streamingProgress}%</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] transition-all duration-300 ease-out"
              style={{ width: `${streamingProgress}%` }}
            />
          </div>
          {streamingMessage && (
            <p className="text-white/60 text-xs mt-2">{streamingMessage}</p>
          )}
        </div>
      )}

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white mb-2">Generated Architecture</h2>
          <p className="text-white/60">
            {loading && useStreaming ? 'Streaming in real-time...' : 'Review and customize your system architecture'}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onCopyAll}
            className="px-4 py-2 glass rounded-lg text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm"
            title="Copy all to clipboard"
          >
            <Copy className="w-4 h-4" />
            Copy All
          </button>
          <div className="relative group">
            <button className="px-4 py-2 glass rounded-lg text-white hover:bg-white/5 transition-all flex items-center gap-2 text-sm">
              <Download className="w-4 h-4" />
              Export
            </button>
            <div className="absolute right-0 top-full mt-2 glass-strong rounded-lg border border-white/10 p-2 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10">
              <button
                onClick={() => onExport('markdown')}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/5 text-white text-sm flex items-center gap-2"
              >
                <FileCode className="w-4 h-4" />
                Markdown
              </button>
              <button
                onClick={() => onExport('json')}
                className="w-full text-left px-3 py-2 rounded hover:bg-white/5 text-white text-sm flex items-center gap-2"
              >
                <Code className="w-4 h-4" />
                JSON
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <CollapsibleSection
            key={section.id}
            icon={section.icon}
            title={section.title}
            isExpanded={expandedSections.has(section.id)}
            onToggle={() => toggleSection(section.id)}
          >
            {section.content}
          </CollapsibleSection>
        ))}
      </div>
    </div>
  )
}

function CollapsibleSection({ icon, title, isExpanded, onToggle, children }: { icon: React.ReactNode, title: string, isExpanded: boolean, onToggle: () => void, children: React.ReactNode }) {
  return (
    <div className="glass-strong rounded-xl border border-white/10 overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full px-6 py-4 flex items-center justify-between hover:bg-white/5 transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 flex items-center justify-center text-[#00E8FF]">
            {icon}
          </div>
          <span className="text-lg font-semibold text-white">{title}</span>
        </div>
        {isExpanded ? <ChevronUp className="w-5 h-5 text-white/60" /> : <ChevronDown className="w-5 h-5 text-white/60" />}
      </button>
      {isExpanded && (
        <div className="px-6 py-4 border-t border-white/10">
          {children}
        </div>
      )}
    </div>
  )
}

function ArchitectureContent({ data }: { data: string }) {
  return (
  <div className="space-y-4">
      <div className="glass rounded-lg p-6 prose prose-invert prose-headings:text-white prose-p:text-white/80 prose-strong:text-white prose-ul:text-white/80 prose-li:text-white/80 max-w-none">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            h2: ({node, ...props}) => <h2 className="text-2xl font-bold text-white mt-6 mb-4 border-b border-white/10 pb-2" {...props} />,
            h3: ({node, ...props}) => <h3 className="text-xl font-semibold text-white mt-4 mb-3" {...props} />,
            h4: ({node, ...props}) => <h4 className="text-lg font-semibold text-white mt-3 mb-2" {...props} />,
            p: ({node, ...props}) => <p className="text-white/80 leading-relaxed mb-3" {...props} />,
            ul: ({node, ...props}) => <ul className="list-disc list-inside space-y-2 text-white/80 ml-4 mb-4" {...props} />,
            ol: ({node, ...props}) => <ol className="list-decimal list-inside space-y-2 text-white/80 ml-4 mb-4" {...props} />,
            li: ({node, ...props}) => <li className="text-white/80" {...props} />,
            code: ({node, inline, ...props}: any) => {
              const match = /language-(\w+)/.exec(props.className || '');
              return !inline && match ? (
                <SyntaxHighlighter
                  style={vscDarkPlus}
                  language={match[1]}
                  PreTag="div"
                  className="rounded-lg my-4"
                  {...props}
                />
              ) : (
                <code className="bg-[#0A0E27] px-2 py-1 rounded text-sm text-[#00E8FF] font-mono" {...props} />
              );
            },
            blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-[#00E8FF] pl-4 italic text-white/70 my-4" {...props} />,
            strong: ({node, ...props}) => <strong className="text-white font-semibold" {...props} />,
          }}
        >
          {data}
        </ReactMarkdown>
    </div>
  </div>
)
}

function ApiContent({ data }: { data: any[] }) {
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
          <h4 className="text-white font-semibold mb-2 text-lg">REST API Endpoints</h4>
          <p className="text-white/60 text-sm">No API routes generated. The model may have returned invalid data.</p>
        </div>
      </div>
    );
  }

  return (
  <div className="space-y-4">
      <div className="glass rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-white font-semibold text-lg">REST API Endpoints</h4>
          <span className="text-white/40 text-sm">{routes.length} endpoints</span>
        </div>
        <div className="space-y-3">
          {routes.map((route, i) => (
            <div key={i} className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 hover:border-[#00E8FF]/30 transition-all group">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div className="flex items-center gap-3 flex-1">
                  <span className={`px-3 py-1 rounded-md text-xs font-bold font-mono ${
                    route.method === 'GET' ? 'bg-green-500/20 text-green-400 border border-green-500/30' :
                    route.method === 'POST' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                    route.method === 'PUT' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
                    route.method === 'DELETE' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
                    route.method === 'PATCH' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30' :
                    'bg-gray-500/20 text-gray-400 border border-gray-500/30'
                  }`}>
                    {route.method}
                  </span>
                  <code className="text-white font-mono text-sm bg-[#131629] px-2 py-1 rounded">{route.path}</code>
                </div>
                <button
                  onClick={() => copyToClipboard(`${route.method} ${route.path}`, i)}
                  className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
                >
                  {copiedIndex === i ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-white/60" />
                  )}
                </button>
              </div>
              <p className="text-white/70 text-sm mb-3 leading-relaxed">{route.description}</p>
              
              {(route.requestBody || route.responseBody) && (
                <div className="grid md:grid-cols-2 gap-3 mt-3 pt-3 border-t border-white/5">
                  {route.requestBody && (
                    <div>
                      <div className="text-white/50 text-xs font-semibold mb-1.5 uppercase tracking-wide">Request Body</div>
                      <pre className="text-xs text-white/60 bg-[#131629] p-2 rounded overflow-x-auto font-mono">
                        {JSON.stringify(route.requestBody, null, 2)}
                      </pre>
                    </div>
                  )}
                  {route.responseBody && (
                    <div>
                      <div className="text-white/50 text-xs font-semibold mb-1.5 uppercase tracking-wide">Response Body</div>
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
)
}

function DatabaseContent({ data }: { data: any }) {
  const tables = Array.isArray(data?.tables) ? data.tables : [];
  const relationships = Array.isArray(data?.relationships) ? data.relationships : [];
  
  if (tables.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <h4 className="text-white font-semibold mb-4 text-lg">Database Schema</h4>
          <p className="text-white/60 text-sm">No database schema generated. The model may have returned invalid data.</p>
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
            {relationships.length > 0 && <span className="text-white/40">{relationships.length} relationships</span>}
          </div>
        </div>
        
        <div className="space-y-4 mb-6">
          {tables.map((table: any, i: number) => (
            <div key={i} className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 hover:border-[#00E8FF]/30 transition-all">
              <div className="flex items-center gap-2 mb-3">
                <Database className="w-4 h-4 text-[#00E8FF]" />
                <h5 className="text-white font-semibold text-base font-mono">{table.name}</h5>
                {table.indexes && table.indexes.length > 0 && (
                  <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded">
                    {table.indexes.length} index{table.indexes.length !== 1 ? 'es' : ''}
                  </span>
                )}
              </div>
              <div className="space-y-2">
                {table.columns?.map((col: any, j: number) => (
                  <div key={j} className="flex items-center gap-3 text-sm bg-[#131629] p-2 rounded">
                    <code className="text-white font-mono flex-1">{col.name}</code>
                    <span className="text-[#00E8FF] font-mono text-xs">{col.type}</span>
                    <div className="flex gap-2">
                      {col.primaryKey && <span className="px-1.5 py-0.5 bg-yellow-500/20 text-yellow-400 text-xs rounded font-semibold">PK</span>}
                      {col.nullable === false && <span className="px-1.5 py-0.5 bg-red-500/20 text-red-400 text-xs rounded">NOT NULL</span>}
                      {col.foreignKey && <span className="px-1.5 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">FK</span>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {relationships.length > 0 && (
          <div className="border-t border-white/10 pt-4">
            <h5 className="text-white font-semibold mb-3 text-sm uppercase tracking-wide">Relationships</h5>
            <div className="space-y-2">
              {relationships.map((rel: any, i: number) => (
                <div key={i} className="flex items-center gap-2 text-sm text-white/70 bg-[#0A0E27] p-2 rounded">
                  <span className="font-mono text-white">{rel.from}</span>
                  <span className="text-[#00E8FF]">→</span>
                  <span className="font-mono text-white">{rel.to}</span>
                  <span className="ml-auto text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded">{rel.type}</span>
                </div>
              ))}
            </div>
          </div>
        )}
    </div>
  </div>
)
}

function DiagramsContent({ data }: { data: any[] }) {
  // Better validation and handling
  let diagrams: any[] = [];
  
  if (Array.isArray(data)) {
    diagrams = data.filter((diagram: any) => 
      diagram && 
      typeof diagram === 'object' &&
      diagram.content &&
      typeof diagram.content === 'string' &&
      diagram.content.trim().length > 0
    );
  } else if (data && typeof data === 'object') {
    // Handle case where data might be a single object or wrapped
    if (data.content) {
      diagrams = [data];
    } else if (data.diagrams && Array.isArray(data.diagrams)) {
      diagrams = data.diagrams;
    }
  }
  
  if (diagrams.length === 0) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6 border border-yellow-500/30 bg-yellow-500/10">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-white font-semibold mb-1">No Diagrams Generated</h4>
              <p className="text-white/60 text-sm mb-2">
                The AI model did not generate any Mermaid diagrams. This can happen if:
              </p>
              <ul className="text-white/60 text-sm list-disc list-inside space-y-1">
                <li>The prompt was too vague or complex</li>
                <li>The model had difficulty parsing the request</li>
                <li>Try regenerating with a more specific prompt</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {diagrams.map((diagram, i) => {
        // Ensure content is properly formatted
        const content = typeof diagram.content === 'string' 
          ? diagram.content.trim() 
          : String(diagram.content || '').trim();
        
        if (!content) {
          return null;
        }

        return (
          <MermaidDiagram
            key={i}
            content={content}
            title={diagram.title || `Diagram ${i + 1}`}
            type={diagram.type || 'flowchart'}
          />
        );
      })}
    </div>
  )
}

function FileStructureContent({ data }: { data: any }) {
  if (!data || (!data.directories?.length && !data.files?.length)) {
    return (
      <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <p className="text-white/60 text-sm">No file structure generated. The model may have returned invalid data.</p>
        </div>
      </div>
    );
  }

  const renderDirectory = (directory: any, depth = 0): React.ReactNode => {
    return (
      <div key={directory.path || directory.name}>
        <div className="flex items-start gap-2 py-1.5" style={{ marginLeft: `${depth * 20}px` }}>
          <span className="text-[#00E8FF] mt-0.5 text-lg">📁</span>
          <code className="text-white font-mono text-sm font-semibold">{directory.name}</code>
        </div>
        {directory.children?.map((child: any) => {
          if (child.children || child.type === 'directory') {
            return renderDirectory(child, depth + 1);
          }
          return (
            <div key={child.path || child.name} className="flex items-start gap-2 py-1" style={{ marginLeft: `${(depth + 1) * 20}px` }}>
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
          <h4 className="text-white font-semibold text-lg">Project Structure</h4>
          <code className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded font-mono">
            {data.root || 'project'}
          </code>
        </div>
        
        <div className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 space-y-1 max-h-96 overflow-y-auto">
          {data.directories?.map((dir: any) => renderDirectory(dir))}
          
          {data.files?.map((file: any) => (
            <div key={file.path || file.name} className="flex items-start gap-2 py-1">
              <span className="text-white/60 mt-0.5">📄</span>
              <div className="flex-1">
                <code className="text-white font-mono text-sm">{file.name}</code>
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

function CodeContent({ data }: { data: any[] }) {
  const codeTemplates = Array.isArray(data) ? data : [];
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  
  const copyToClipboard = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };
  
  if (codeTemplates.length === 0) {
    return (
  <div className="space-y-4">
        <div className="glass rounded-lg p-6">
          <p className="text-white/60 text-sm">No code templates generated. The model may have returned invalid data.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {codeTemplates.map((code, i) => (
        <div key={i} className="glass rounded-lg p-6 border border-white/5 hover:border-[#00E8FF]/30 transition-all group">
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <FileCode className="w-4 h-4 text-[#00E8FF]" />
                <code className="text-white font-mono text-sm">{code.filePath}</code>
              </div>
              {code.description && (
                <p className="text-white/60 text-sm mt-1">{code.description}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-white/40 bg-white/5 px-2 py-1 rounded uppercase">
                {code.language || 'text'}
              </span>
              <button
                onClick={() => copyToClipboard(code.content, i)}
                className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
              >
                {copiedIndex === i ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4 text-white/60" />
                )}
              </button>
            </div>
          </div>
          <div className="bg-[#0A0E27] border border-white/5 rounded-lg overflow-hidden">
            <SyntaxHighlighter
              language={code.language?.toLowerCase() || 'typescript'}
              style={vscDarkPlus}
              customStyle={{
                margin: 0,
                padding: '1rem',
                background: '#0A0E27',
                fontSize: '0.875rem',
              }}
            >
              {code.content}
            </SyntaxHighlighter>
          </div>
    </div>
      ))}
  </div>
)
}
