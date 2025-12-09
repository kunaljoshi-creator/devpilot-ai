'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'

interface CodeBlockProps {
  code: string
  language?: string
}

export default function CodeBlock({ code, language = 'typescript' }: CodeBlockProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative group">
      <div className="absolute top-4 right-4 z-10">
        <button
          onClick={handleCopy}
          className="p-2 glass rounded-lg hover:bg-white/10 transition-all"
        >
          {copied ? (
            <Check className="w-4 h-4 text-[#00E8FF]" />
          ) : (
            <Copy className="w-4 h-4 text-white/60" />
          )}
        </button>
      </div>
      <pre className="text-sm text-white/80 bg-[#0A0E27] p-4 rounded-lg overflow-x-auto border border-white/10">
        <code>{code}</code>
      </pre>
    </div>
  )
}

