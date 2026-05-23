"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import pb from "@/lib/pocketbase"
import Link from "next/link"

export default function LoginPage() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    try {
      await pb.collection("users").authWithPassword(email, password)
      router.push("/dashboard") // Redirect to dashboard after login
    } catch (err: any) {
      setError(err.message || "Erro ao fazer login. Verifique suas credenciais.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 rounded-xl bg-[var(--accent)] text-white flex items-center justify-center font-extrabold text-2xl shadow-lg">
            N
          </div>
        </div>
        <h1 className="text-2xl font-bold text-center mb-6">Entrar no NutriFlow</h1>
        
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Email</label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
              placeholder="seu@email.com"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
              placeholder="••••••••"
              required
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full p-3 rounded-lg bg-[var(--accent)] text-white font-bold transition-opacity hover:opacity-90 disabled:opacity-50 mt-2"
          >
            {loading ? "Entrando..." : "Entrar"}
          </button>
        </form>
        
        <p className="text-center mt-6 text-sm text-[var(--muted)]">
          Não tem uma conta? <Link href="/signup" className="text-[var(--accent)] font-semibold">Cadastre-se</Link>
        </p>
      </div>
    </div>
  )
}
