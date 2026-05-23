"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { LayoutDashboard, Utensils, Heart, ChefHat, Settings } from "lucide-react"
import { cn } from "@/lib/utils"

const navItems = [
  { href: "/dashboard", label: "Hoje", icon: LayoutDashboard },
  { href: "/meal-plans", label: "Cardápio", icon: Utensils },
  { href: "/symptoms", label: "Sintomas", icon: Heart },
  { href: "/recipes", label: "Receitas", icon: ChefHat },
  { href: "/settings", label: "Ajustes", icon: Settings },
]

export function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="bottom-nav">
      {navItems.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(item.href + "/")
        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn("nav-item", isActive && "active")}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Link>
        )
      })}
    </nav>
  )
}

export function BottomNavSpacer() {
  return <div className="h-20" />
}
