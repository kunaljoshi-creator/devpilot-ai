'use client'

import { ReactNode } from 'react'
import { motion } from 'framer-motion'

interface CardProps {
  children: ReactNode
  className?: string
  hover?: boolean
  glow?: 'cyan' | 'purple' | 'none'
}

export default function Card({ children, className = '', hover = false, glow = 'none' }: CardProps) {
  const glowClasses = {
    cyan: 'hover:shadow-neon-cyan',
    purple: 'hover:shadow-neon-purple',
    none: ''
  }

  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -2 } : {}}
      className={`glass rounded-2xl border border-white/10 p-6 ${glowClasses[glow]} ${className}`}
    >
      {children}
    </motion.div>
  )
}

