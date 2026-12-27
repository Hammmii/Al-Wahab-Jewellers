'use client'

import { type ReactNode } from 'react'
import { MotionConfig } from 'motion/react'

// Respects the visitor's OS-level "reduce motion" setting for every Motion
// animation (Reveal, Stagger, etc.), not only CSS keyframes.
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>
}
