"use client"

import { BottomNav } from "./bottom-nav"

interface AppShellProps {
  children: React.ReactNode
  hideNav?: boolean
}

export function AppShell({ children, hideNav }: AppShellProps) {
  return (
    <div className="app-shell">
      {children}
      {!hideNav && <BottomNav />}
    </div>
  )
}
