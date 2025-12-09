'use client'

import { Loader2 } from 'lucide-react'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

export function LoadingSpinner({ size = 'md', className = '' }: LoadingSpinnerProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-6 h-6',
    lg: 'w-8 h-8',
  }

  return (
    <Loader2 className={`${sizeClasses[size]} text-[#00E8FF] animate-spin ${className}`} />
  )
}

export function LoadingOverlay({ message }: { message?: string }) {
  return (
    <div className="fixed inset-0 bg-[#0A0E27]/80 backdrop-blur-sm z-50 flex items-center justify-center">
      <div className="glass-strong rounded-2xl p-8 border border-white/10 flex flex-col items-center gap-4">
        <LoadingSpinner size="lg" />
        {message && <p className="text-white/80 text-lg">{message}</p>}
      </div>
    </div>
  )
}

