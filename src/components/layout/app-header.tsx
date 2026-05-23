"use client"

import { cn } from "@/lib/utils"
import { Sparkles } from "lucide-react"

interface AppHeaderProps {
  left?: React.ReactNode
  right?: React.ReactNode
  className?: string
}

export function AppHeader({ left, right, className }: AppHeaderProps) {
  return (
    <div className={cn("app-header", className)}>
      <div className="flex items-center gap-2">
        {left || (
          <>
            <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center font-extrabold text-sm">
              N
            </div>
            <span className="font-bold text-base">NutriFlow</span>
          </>
        )}
      </div>
      {right}
    </div>
  )
}

export function Logo() {
  return (
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 rounded-lg bg-[var(--accent)] text-white flex items-center justify-center font-extrabold text-sm">
        N
      </div>
      <span className="font-bold text-base">NutriFlow</span>
    </div>
  )
}

export function StreakBadge({ days }: { days: number }) {
  return (
    <div className="flex items-center gap-1.5 bg-[var(--warning-bg)] text-[var(--warning)] px-3 py-1.5 rounded-full text-xs font-bold">
      <span>🔥</span>
      <span>{days} dias</span>
    </div>
  )
}
