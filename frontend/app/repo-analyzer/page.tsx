'use client'

import { useState, useEffect } from 'react'
import { ArrowLeft, Github, AlertTriangle, FileText, MessageSquare, X, Loader2, AlertCircle, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { analyzeRepository, RepoAnalyzeResponse } from '@/lib/api/repo'
import { queryRAG, indexRAG, RAGQueryResponse, getCommitsSummary, getCommentsSummary, CommitsSummaryResponse, CommentsSummaryResponse } from '@/lib/api/rag'
import { showToast } from '@/components/ui/Toast'

export default function RepoAnalyzer() {
  const [repoUrl, setRepoUrl] = useState('')
  const [token, setToken] = useState('')
  const [showToken, setShowToken] = useState(false)
  const [analyzed, setAnalyzed] = useState(false)
  const [showChat, setShowChat] = useState(false)
  const [loading, setLoading] = useState(false)
  const [indexing, setIndexing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [analysisData, setAnalysisData] = useState<RepoAnalyzeResponse | null>(null)
  const [ragIndexId, setRagIndexId] = useState<string | null>(null)

  // Load indexId from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && repoUrl) {
      const savedIndexId = localStorage.getItem('ragIndexId')
      const savedRepoUrl = localStorage.getItem('ragRepoUrl')
      
      // Only restore if repo URL matches
      if (savedIndexId && savedRepoUrl && savedRepoUrl === repoUrl.trim()) {
        setRagIndexId(savedIndexId)
      } else if (savedIndexId && savedRepoUrl && savedRepoUrl !== repoUrl.trim()) {
        // Different repo, clear old index
        localStorage.removeItem('ragIndexId')
        localStorage.removeItem('ragRepoUrl')
        setRagIndexId(null)
      }
    }
  }, [repoUrl])

  // Save indexId to localStorage when it changes
  useEffect(() => {
    if (ragIndexId && typeof window !== 'undefined') {
      localStorage.setItem('ragIndexId', ragIndexId)
      localStorage.setItem('ragRepoUrl', repoUrl)
    } else if (!ragIndexId && typeof window !== 'undefined') {
      localStorage.removeItem('ragIndexId')
      localStorage.removeItem('ragRepoUrl')
    }
  }, [ragIndexId, repoUrl])
  const [commitsData, setCommitsData] = useState<CommitsSummaryResponse | null>(null)
  const [commentsData, setCommentsData] = useState<CommentsSummaryResponse | null>(null)
  const [loadingCommits, setLoadingCommits] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)
  const [activeTab, setActiveTab] = useState<'analysis' | 'commits' | 'comments'>('analysis')

  const handleAnalyze = async () => {
    if (!repoUrl.trim()) {
      const errorMsg = 'Please enter a repository URL'
      setError(errorMsg)
      showToast(errorMsg, 'warning')
      return
    }

    setLoading(true)
    setError(null)
    setIndexing(false)
    showToast('Analyzing repository...', 'info')

    try {
      // Step 1: Analyze the repository
      const result = await analyzeRepository({
        repoUrl: repoUrl.trim(),
        githubToken: token || undefined,
      })
      setAnalysisData(result)
      setAnalyzed(true)
      showToast('Repository analyzed successfully!', 'success')

      // Step 2: Index the repository for RAG with LangChain
      setIndexing(true)
      showToast('Indexing repository for RAG...', 'info')
      try {
        const indexResult = await indexRAG({
          repoPath: repoUrl.trim(),
          githubToken: token || undefined,
          chunkSize: 1000,
          chunkOverlap: 200,
        })
        setRagIndexId(indexResult.indexId)
        setIndexing(false)
        showToast('Repository indexed successfully! You can now ask questions.', 'success')
      } catch (indexError: any) {
        console.warn('Failed to index repository for RAG:', indexError)
        setIndexing(false)
        showToast('Analysis complete, but RAG indexing failed. You can still view results.', 'warning')
        // Don't fail the whole operation if indexing fails
        // User can still view the analysis results
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to analyze repository'
      setError(errorMsg)
      showToast(errorMsg, 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleLoadCommits = async () => {
    if (!repoUrl.trim()) {
      showToast('No repository URL available', 'warning')
      return
    }

    setLoadingCommits(true)
    try {
      const result = await getCommitsSummary({
        repoUrl: repoUrl.trim(),
        githubToken: token.trim() || undefined, // Only pass if token is provided
      })
      setCommitsData(result)
      setActiveTab('commits')
      showToast('Commits loaded successfully', 'success')
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to load commits'
      showToast(errorMsg, 'error')
      
      // Show helpful message if token is needed
      if (errorMsg.includes('token') || errorMsg.includes('authentication') || errorMsg.includes('private')) {
        showToast('This appears to be a private repository. Please provide a GitHub token.', 'warning')
      }
    } finally {
      setLoadingCommits(false)
    }
  }

  const handleLoadComments = async () => {
    if (!repoUrl.trim()) {
      showToast('No repository URL available', 'warning')
      return
    }

    setLoadingComments(true)
    try {
      const result = await getCommentsSummary({
        repoUrl: repoUrl.trim(),
        githubToken: token.trim() || undefined, // Only pass if token is provided
      })
      setCommentsData(result)
      setActiveTab('comments')
      showToast('PRs & Issues loaded successfully', 'success')
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to load PRs & Issues'
      showToast(errorMsg, 'error')
      
      // Show helpful message if token is needed
      if (errorMsg.includes('token') || errorMsg.includes('authentication') || errorMsg.includes('private')) {
        showToast('This appears to be a private repository. Please provide a GitHub token.', 'warning')
      }
    } finally {
      setLoadingComments(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#0A0E27]">
      {/* Header */}
      <header className="glass-strong border-b border-white/10 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center gap-4">
          <Link href="/dashboard" className="p-2 glass rounded-lg hover:bg-white/5 transition-all">
            <ArrowLeft className="w-5 h-5 text-white" />
          </Link>
          <h1 className="text-2xl font-bold gradient-text">Repo Analyzer</h1>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-8">
        {!analyzed ? (
          <div className="max-w-3xl mx-auto">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-white mb-2">Analyze GitHub Repository</h2>
              <p className="text-white/60">Get AI-powered insights on your codebase</p>
            </div>

            {error && (
              <div className="mb-6 glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-400">{error}</p>
              </div>
            )}

            <div className="glass-strong rounded-2xl p-8 border border-white/10 space-y-6">
              <div>
                <label className="block text-white font-semibold mb-2">GitHub Repository URL</label>
                <div className="flex gap-4">
                  <div className="flex-1 relative">
                    <Github className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                    <input
                      type="text"
                      value={repoUrl}
                      onChange={(e) => setRepoUrl(e.target.value)}
                      placeholder="https://github.com/username/repo"
                      className="w-full pl-12 pr-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
                      disabled={loading}
                    />
                  </div>
                </div>
              </div>

              <div>
                <button
                  onClick={() => setShowToken(!showToken)}
                  className="text-[#00E8FF] hover:text-[#00E8FF]/80 text-sm mb-2"
                >
                  {showToken ? 'Hide' : 'Show'} GitHub Token (Optional)
                </button>
                {showToken && (
                  <div>
                    <label className="block text-white/70 text-sm mb-2">
                      GitHub Personal Access Token
                      <span className="text-white/50 text-xs ml-2">(Required for private repos)</span>
                    </label>
                    <input
                      type="password"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxx (optional for public repos)"
                      className="w-full px-4 py-3 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
                      disabled={loading}
                    />
                    <p className="text-white/50 text-xs mt-2">
                      Public repositories work without a token (with rate limits). 
                      Private repositories require a token. 
                      <a 
                        href="https://github.com/settings/tokens" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[#00E8FF] hover:underline ml-1"
                      >
                        Create token
                      </a>
                    </p>
                  </div>
                )}
              </div>

              <button
                onClick={handleAnalyze}
                disabled={loading || !repoUrl.trim()}
                className="w-full py-4 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-xl text-white font-semibold hover:shadow-neon-cyan transition-all hover:scale-[1.02] ripple disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100 flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Analyzing Repository...
                  </>
                ) : (
                  'Analyze Repository'
                )}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {loading && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-[#00E8FF] animate-spin" />
              </div>
            )}

            {error && (
              <div className="glass-strong rounded-xl p-4 border border-red-500/50 bg-red-500/10 flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <p className="text-red-400">{error}</p>
              </div>
            )}

            {/* Tabs */}
            <div className="glass-strong rounded-xl border border-white/10 p-2 flex gap-2">
              <button
                onClick={() => setActiveTab('analysis')}
                className={`flex-1 px-4 py-2 rounded-lg transition-all ${
                  activeTab === 'analysis'
                    ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
              >
                Code Analysis
              </button>
              <button
                onClick={() => {
                  if (!commitsData && !loadingCommits) {
                    handleLoadCommits()
                  } else if (commitsData) {
                    setActiveTab('commits')
                  }
                }}
                disabled={loadingCommits}
                className={`flex-1 px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'commits'
                    ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                } disabled:opacity-50`}
              >
                {loadingCommits ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'Commits'
                )}
              </button>
              <button
                onClick={() => {
                  if (!commentsData && !loadingComments) {
                    handleLoadComments()
                  } else if (commentsData) {
                    setActiveTab('comments')
                  }
                }}
                disabled={loadingComments}
                className={`flex-1 px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-2 ${
                  activeTab === 'comments'
                    ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] text-white'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                } disabled:opacity-50`}
              >
                {loadingComments ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Loading...
                  </>
                ) : (
                  'PRs & Issues'
                )}
              </button>
            </div>

            {/* Tab Content */}
            {activeTab === 'analysis' && analysisData && (
              <>
                {/* Status Panels */}
                <div className="grid md:grid-cols-2 gap-6">
                  <StatusPanel title="Repo Structure" icon={<FileText />}>
                    <RepoTree structure={analysisData.repoTree.structure} />
                  </StatusPanel>
                  <StatusPanel title="File Summaries" icon={<FileText />}>
                    <FileSummaries summaries={analysisData.fileSummaries} />
                  </StatusPanel>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <StatusPanel title="Detected Issues" icon={<AlertTriangle />}>
                    <IssuesList issues={analysisData.detectedIssues} />
                  </StatusPanel>
                  <StatusPanel title="Suggestions" icon={<AlertTriangle />}>
                    <SuggestionsList suggestions={analysisData.suggestions} />
                  </StatusPanel>
                </div>

                <StatusPanel title="Auto-generated README" icon={<FileText />}>
                  <ReadmePreview readme={analysisData.readmeAutoGen} />
                </StatusPanel>
              </>
            )}

            {activeTab === 'commits' && commitsData && (
              <CommitsView data={commitsData} />
            )}

            {activeTab === 'comments' && commentsData && (
              <CommentsView data={commentsData} />
            )}
          </div>
        )}
      </main>

      {/* Floating RAG Chat */}
      {analyzed && (
        <>
          {!showChat ? (
            <button
              onClick={() => {
                // Verify index still exists before opening chat
                if (ragIndexId) {
                  setShowChat(true)
                } else {
                  showToast('Please re-analyze the repository to create an index', 'warning')
                }
              }}
              disabled={!ragIndexId || indexing}
              className={`fixed bottom-8 right-8 w-16 h-16 rounded-full flex items-center justify-center shadow-neon-cyan hover:scale-110 transition-all animate-float ${
                ragIndexId && !indexing
                  ? 'bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF]'
                  : 'bg-gray-500/50 cursor-not-allowed opacity-50'
              }`}
              title={!ragIndexId ? 'Indexing repository...' : 'Ask questions about the codebase'}
            >
              {indexing ? (
                <Loader2 className="w-6 h-6 text-white animate-spin" />
              ) : (
                <MessageSquare className="w-6 h-6 text-white" />
              )}
            </button>
          ) : (
            <RAGChat 
              onClose={() => setShowChat(false)} 
              indexId={ragIndexId} 
              indexing={indexing}
            />
          )}
        </>
      )}
    </div>
  )
}

function StatusPanel({ title, icon, children }: { title: string, icon: React.ReactNode, children: React.ReactNode }) {
  return (
    <div className="glass-strong rounded-xl border border-white/10 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#00E8FF]/20 to-[#9D6CFF]/20 flex items-center justify-center text-[#00E8FF]">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-white">{title}</h3>
      </div>
      {children}
    </div>
  )
}

function RepoTree({ structure }: { structure: any }) {
  const renderTree = (node: any, depth = 0): React.ReactNode => {
    if (!node) return null

    return (
      <div key={node.path || node.name} className={depth > 0 ? 'ml-4' : ''}>
        <div className="text-white/80 text-sm">
          {node.type ? '📄' : '📁'} {node.name}
        </div>
        {node.children && node.children.length > 0 && (
          <div className="ml-4 space-y-1">
            {node.children.map((child: any) => renderTree(child, depth + 1))}
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-2 text-sm max-h-96 overflow-y-auto">
      {renderTree(structure)}
    </div>
  )
}

function FileSummaries({ summaries }: { summaries: any[] }) {
  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {summaries.slice(0, 10).map((summary, i) => (
        <div key={i} className="glass rounded-lg p-3">
          <div className="text-white font-semibold text-sm mb-1">{summary.path}</div>
          <div className="text-white/60 text-xs mb-1">{summary.summary}</div>
          <div className="flex items-center gap-2 text-xs text-white/40">
            <span>{summary.language}</span>
            <span>•</span>
            <span>{summary.linesOfCode} lines</span>
          </div>
        </div>
      ))}
      {summaries.length > 10 && (
        <div className="text-white/60 text-xs text-center">+ {summaries.length - 10} more files</div>
      )}
    </div>
  )
}

function IssuesList({ issues }: { issues: any[] }) {
  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'error': return 'border-red-500 text-red-500'
      case 'warning': return 'border-yellow-500 text-yellow-500'
      default: return 'border-blue-500 text-blue-500'
    }
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {issues.slice(0, 20).map((issue, i) => (
        <div key={i} className={`flex items-start gap-3 glass rounded-lg p-3 border-l-2 ${getSeverityColor(issue.severity)}`}>
          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <div className="text-white font-semibold text-sm mb-1">
              {issue.type}: {issue.message}
            </div>
            <div className="text-white/60 text-xs">
              {issue.file}:{issue.line}
            </div>
            {issue.suggestion && (
              <div className="text-white/70 text-xs mt-1">
                💡 {issue.suggestion}
              </div>
            )}
          </div>
        </div>
      ))}
      {issues.length > 20 && (
        <div className="text-white/60 text-xs text-center">+ {issues.length - 20} more issues</div>
      )}
    </div>
  )
}

function SuggestionsList({ suggestions }: { suggestions: any[] }) {
  // Better validation
  const validSuggestions = Array.isArray(suggestions) 
    ? suggestions.filter((s: any) => s && s.message && typeof s.message === 'string' && s.message.trim().length > 0)
    : [];

  if (validSuggestions.length === 0) {
    return (
      <div className="space-y-3">
        <div className="glass rounded-lg p-4 border border-yellow-500/30 bg-yellow-500/10">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="text-white font-semibold mb-1">No Suggestions Generated</h4>
              <p className="text-white/60 text-sm">
                The AI model did not generate any suggestions. This can happen if:
              </p>
              <ul className="text-white/60 text-sm list-disc list-inside space-y-1 mt-2">
                <li>The codebase is too small or simple</li>
                <li>The model had difficulty analyzing the code</li>
                <li>Try regenerating the analysis</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-3 max-h-96 overflow-y-auto">
      {validSuggestions.map((suggestion, i) => (
        <div key={i} className="glass rounded-lg p-3 border border-white/5 hover:border-[#00E8FF]/30 transition-all">
          <div className="flex items-center justify-between mb-1">
            <div className="text-white font-semibold text-sm capitalize">{suggestion.type || 'suggestion'}</div>
            <span className={`text-xs px-2 py-1 rounded font-semibold ${
              suggestion.priority === 'high' ? 'bg-red-500/20 text-red-400 border border-red-500/30' :
              suggestion.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30' :
              'bg-blue-500/20 text-blue-400 border border-blue-500/30'
            }`}>
              {suggestion.priority || 'medium'}
            </span>
          </div>
          <div className="text-white/70 text-sm leading-relaxed mb-2">{suggestion.message}</div>
          {suggestion.file && suggestion.file !== 'general' && (
            <div className="text-white/40 text-xs mt-1 font-mono bg-[#0A0E27] px-2 py-1 rounded inline-block">
              {suggestion.file}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function ReadmePreview({ readme }: { readme: string }) {
  return (
    <div className="glass rounded-lg p-4 max-h-96 overflow-y-auto">
      <pre className="text-sm text-white/80 whitespace-pre-wrap font-sans">{readme}</pre>
    </div>
  )
}

function CommitsView({ data }: { data: CommitsSummaryResponse }) {
  return (
    <div className="space-y-6">
      {data.summary && (
        <StatusPanel title="AI Summary" icon={<MessageSquare />}>
          <div className="glass rounded-lg p-4">
            <p className="text-white/80 whitespace-pre-wrap text-sm">{data.summary}</p>
          </div>
        </StatusPanel>
      )}
      
      <StatusPanel title={`Commits (${data.totalCommits})`} icon={<Github />}>
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {data.commits.map((commit, i) => (
            <a
              key={i}
              href={commit.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block glass rounded-lg p-4 hover:bg-white/5 transition-all border border-white/10 hover:border-[#00E8FF]/50"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="text-white font-semibold text-sm mb-1 line-clamp-2">
                    {commit.message.split('\n')[0]}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/60">
                    <span>{commit.author}</span>
                    <span>•</span>
                    <span>{new Date(commit.date).toLocaleDateString()}</span>
                    <span>•</span>
                    <span className="font-mono text-[#00E8FF]">{commit.sha.substring(0, 7)}</span>
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-white/40 flex-shrink-0 ml-2" />
              </div>
              {(commit.additions || commit.deletions || commit.filesChanged) && (
                <div className="flex items-center gap-4 text-xs text-white/50 mt-2">
                  {commit.filesChanged && (
                    <span>{commit.filesChanged} file{commit.filesChanged !== 1 ? 's' : ''}</span>
                  )}
                  {commit.additions && (
                    <span className="text-green-400">+{commit.additions}</span>
                  )}
                  {commit.deletions && (
                    <span className="text-red-400">-{commit.deletions}</span>
                  )}
                </div>
              )}
            </a>
          ))}
        </div>
      </StatusPanel>
    </div>
  )
}

function CommentsView({ data }: { data: CommentsSummaryResponse }) {
  return (
    <div className="space-y-6">
      {data.summary && (
        <StatusPanel title="AI Summary" icon={<MessageSquare />}>
          <div className="glass rounded-lg p-4">
            <p className="text-white/80 whitespace-pre-wrap text-sm">{data.summary}</p>
          </div>
        </StatusPanel>
      )}
      
      <StatusPanel title={`Pull Requests & Issues (${data.totalItems})`} icon={<MessageSquare />}>
        <div className="space-y-4 max-h-96 overflow-y-auto">
          {data.comments.map((item, i) => (
            <a
              key={i}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block glass rounded-lg p-4 hover:bg-white/5 transition-all border border-white/10 hover:border-[#00E8FF]/50"
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`text-xs px-2 py-1 rounded ${
                      item.type === 'pr' 
                        ? 'bg-blue-500/20 text-blue-400' 
                        : 'bg-purple-500/20 text-purple-400'
                    }`}>
                      {item.type.toUpperCase()} #{item.id}
                    </span>
                    <span className="text-white font-semibold text-sm">{item.title}</span>
                  </div>
                  <div className="text-white/60 text-xs mb-2 line-clamp-2">
                    {item.body}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-white/50">
                    <span>{item.author}</span>
                    <span>•</span>
                    <span>{new Date(item.date).toLocaleDateString()}</span>
                    {item.comments.length > 0 && (
                      <>
                        <span>•</span>
                        <span>{item.comments.length} comment{item.comments.length !== 1 ? 's' : ''}</span>
                      </>
                    )}
                  </div>
                </div>
                <ExternalLink className="w-4 h-4 text-white/40 flex-shrink-0 ml-2" />
              </div>
              {item.comments.length > 0 && (
                <div className="mt-3 pt-3 border-t border-white/10">
                  <div className="text-xs text-white/60 mb-2">Recent Comments:</div>
                  <div className="space-y-2">
                    {item.comments.slice(0, 2).map((comment, j) => (
                      <div key={j} className="glass rounded p-2 text-xs">
                        <div className="text-white/80 mb-1">
                          <span className="text-[#00E8FF]">{comment.author}</span>
                          <span className="text-white/40 ml-2">
                            {new Date(comment.date).toLocaleDateString()}
                          </span>
                        </div>
                        <div className="text-white/60 line-clamp-2">{comment.body}</div>
                      </div>
                    ))}
                    {item.comments.length > 2 && (
                      <div className="text-xs text-white/40 text-center">
                        + {item.comments.length - 2} more comment{item.comments.length - 2 !== 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </a>
          ))}
        </div>
      </StatusPanel>
    </div>
  )
}

function RAGChat({ onClose, indexId, indexing }: { onClose: () => void, indexId: string | null, indexing: boolean }) {
  // Import showToast at component level
  const showToastLocal = (msg: string, type: 'success' | 'error' | 'info' | 'warning') => {
    showToast(msg, type)
  }
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant', content: string, references?: any[] }>>([
    { role: 'assistant', content: indexId ? 'Ask me anything about this repository!' : 'Repository is being indexed. Please wait...' }
  ])
  const [loading, setLoading] = useState(false)

  const handleSend = async () => {
    if (!message.trim() || loading) return

    if (!indexId) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: indexing 
          ? 'The repository is still being indexed. Please wait a moment and try again.' 
          : 'Repository indexing failed. Please try analyzing the repository again.',
        references: [],
      }])
      return
    }

    // Clear any previous error messages about index
    setIndexValid(null)

    const userMessage = { role: 'user' as const, content: message, references: [] }
    setMessages(prev => [...prev, userMessage])
    setMessage('')
    setLoading(true)

    try {
      const response = await queryRAG({
        question: message,
        indexId,
        maxResults: 5,
      })

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: response.answer,
        references: response.chunks.map(chunk => ({
          file: chunk.filePath,
          lines: `${chunk.startLine}-${chunk.endLine}`,
          snippet: chunk.content.substring(0, 100) + '...',
        })),
      }])
      showToastLocal('Response received', 'success')
      setIndexValid(true)
    } catch (error: any) {
      const errorMsg = error.message || 'Failed to get response'
      
      // Check if error is about index not existing
      if (errorMsg.includes('does not exist') || errorMsg.includes('Index') || errorMsg.includes('re-index')) {
        setIndexValid(false)
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `⚠️ **Index Not Available**\n\nThe repository index is no longer available. This happens when:\n\n• The server was restarted (in-memory indexes are cleared)\n• The index expired or was deleted\n• The index was never created\n\n**Solution:** Please re-analyze the repository to create a new index. Click "Analyze Repository" again.`,
          references: [],
        }])
        showToastLocal('Index expired. Please re-analyze the repository.', 'warning')
        // Clear the invalid indexId
        if (typeof window !== 'undefined') {
          localStorage.removeItem('ragIndexId')
          localStorage.removeItem('ragRepoUrl')
        }
      } else if (errorMsg.includes('No relevant code found')) {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: 'No relevant code found in the indexed repository. Try asking a different question or re-indexing the repository.',
          references: [],
        }])
        showToastLocal('No relevant code found', 'warning')
      } else {
        setMessages(prev => [...prev, {
          role: 'assistant',
          content: `❌ **Error**\n\n${errorMsg}\n\nIf this persists, try re-analyzing the repository.`,
          references: [],
        }])
        showToastLocal(errorMsg, 'error')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed bottom-8 right-8 w-96 h-[600px] glass-strong rounded-2xl border border-white/10 flex flex-col shadow-2xl">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <div>
          <h3 className="text-white font-semibold">RAG Q&A</h3>
          {indexing && (
            <p className="text-xs text-white/40 mt-1">Indexing in progress...</p>
          )}
          {!indexId && !indexing && (
            <p className="text-xs text-yellow-400 mt-1">Index not available</p>
          )}
        </div>
        <button onClick={onClose} className="p-1 hover:bg-white/5 rounded transition-all">
          <X className="w-5 h-5 text-white/60" />
        </button>
      </div>
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`${msg.role === 'user' ? 'text-right' : 'text-left'}`}>
            <div className={`inline-block max-w-[80%] glass rounded-lg p-3 ${msg.role === 'user' ? 'bg-[#00E8FF]/20' : ''}`}>
              <p className="text-white text-sm whitespace-pre-wrap">{msg.content}</p>
              {msg.references && msg.references.length > 0 && (
                <div className="mt-2 pt-2 border-t border-white/10">
                  <div className="text-xs text-white/60">
                    {msg.references.length} reference(s)
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="text-left">
            <div className="inline-block glass rounded-lg p-3">
              <Loader2 className="w-4 h-4 text-[#00E8FF] animate-spin" />
            </div>
          </div>
        )}
      </div>
      <div className="p-4 border-t border-white/10">
        <div className="flex gap-2">
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && handleSend()}
            placeholder={
              indexId 
                ? "Ask about the codebase..." 
                : indexing 
                  ? "Indexing repository..." 
                  : "Index not available"
            }
            className="flex-1 px-4 py-2 glass rounded-lg text-white placeholder:text-white/40 outline-none border border-white/10 focus:border-[#00E8FF] transition-all"
            disabled={loading || !indexId || indexing}
          />
          <button
            onClick={handleSend}
            disabled={loading || !message.trim() || !indexId || indexing}
            className="px-4 py-2 bg-gradient-to-r from-[#00E8FF] to-[#9D6CFF] rounded-lg text-white hover:shadow-neon-cyan transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              'Send'
            )}
          </button>
        </div>
      </div>
    </div>
  )
}
