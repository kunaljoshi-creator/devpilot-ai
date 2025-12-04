'use client'

import { useEffect, useRef, useState } from 'react'
import { Copy, Check, ExternalLink, Loader2 } from 'lucide-react'
import { showToast } from './Toast'

interface MermaidDiagramProps {
  content: string
  title?: string
  type?: string
}

export function MermaidDiagram({ content, title, type }: MermaidDiagramProps) {
  const [copied, setCopied] = useState(false)
  const [rendering, setRendering] = useState(true)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const renderMermaid = async () => {
      if (!containerRef.current) return

      try {
        // Dynamically import mermaid
        const mermaid = await import('mermaid')
        
        // Initialize mermaid
        mermaid.default.initialize({
          startOnLoad: true,
          theme: 'dark',
          themeVariables: {
            primaryColor: '#00E8FF',
            primaryTextColor: '#ffffff',
            primaryBorderColor: '#9D6CFF',
            lineColor: '#00E8FF',
            secondaryColor: '#1A1F3A',
            tertiaryColor: '#131629',
            background: '#0A0E27',
            mainBkgColor: '#0A0E27',
            secondBkgColor: '#131629',
            textColor: '#ffffff',
          },
          flowchart: {
            useMaxWidth: true,
            htmlLabels: true,
            curve: 'basis',
          },
        })

        // Clear container
        containerRef.current.innerHTML = ''

        // Create a unique ID for this diagram
        const id = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
        
        // Create a div with the mermaid content
        const diagramDiv = document.createElement('div')
        diagramDiv.className = 'mermaid'
        diagramDiv.id = id
        diagramDiv.textContent = content
        containerRef.current.appendChild(diagramDiv)

        // Render the diagram
        await mermaid.default.run({
          nodes: [diagramDiv],
          suppressErrors: true,
        })

        setRendering(false)
      } catch (error) {
        console.error('Failed to render Mermaid diagram:', error)
        // Fallback: show the raw content
        if (containerRef.current) {
          containerRef.current.innerHTML = `<pre class="text-white/80 text-sm p-4 overflow-x-auto">${content}</pre>`
        }
        setRendering(false)
      }
    }

    renderMermaid()
  }, [content])

  const handleCopy = () => {
    navigator.clipboard.writeText(content)
    setCopied(true)
    showToast('Diagram code copied to clipboard', 'success')
    setTimeout(() => setCopied(false), 2000)
  }

  const handleOpenInMermaidLive = () => {
    const encoded = encodeURIComponent(content)
    window.open(`https://mermaid.live/edit#base64:${btoa(content)}`, '_blank')
  }

  return (
    <div className="glass rounded-lg p-6 border border-white/5 hover:border-[#00E8FF]/30 transition-all group">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h4 className="text-white font-semibold text-lg">{title || 'Diagram'}</h4>
          {type && (
            <span className="text-xs text-white/40 bg-white/5 px-2 py-0.5 rounded uppercase">
              {type}
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
            title="Copy diagram code"
          >
            {copied ? (
              <Check className="w-4 h-4 text-green-400" />
            ) : (
              <Copy className="w-4 h-4 text-white/60" />
            )}
          </button>
          <button
            onClick={handleOpenInMermaidLive}
            className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 hover:bg-white/5 rounded"
            title="Open in Mermaid Live Editor"
          >
            <ExternalLink className="w-4 h-4 text-white/60" />
          </button>
        </div>
      </div>
      
      <div className="bg-[#0A0E27] border border-white/5 rounded-lg p-4 overflow-x-auto">
        {rendering ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-[#00E8FF] animate-spin" />
            <span className="ml-3 text-white/60">Rendering diagram...</span>
          </div>
        ) : (
          <div ref={containerRef} className="mermaid-container" />
        )}
      </div>
      
      <p className="text-white/40 text-xs mt-3 italic">
        Click the external link icon to edit in{' '}
        <a
          href="https://mermaid.live"
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#00E8FF] hover:underline"
        >
          mermaid.live
        </a>
      </p>
    </div>
  )
}

