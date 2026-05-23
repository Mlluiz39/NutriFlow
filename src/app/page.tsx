"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import pb from "@/lib/pocketbase"

export default function Home() {
  const router = useRouter()

  useEffect(() => {
    if (pb.authStore.isValid) {
      router.replace("/dashboard")
    } else {
      router.replace("/login")
    }
  }, [router])

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-[var(--muted)] text-sm">Carregando...</div>
    </div>
  )
}
