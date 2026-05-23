"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import pb from "@/lib/pocketbase"
import Link from "next/link"

export default function SignupPage() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [passwordConfirm, setPasswordConfirm] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const router = useRouter()

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError("")

    if (password !== passwordConfirm) {
      setError("As senhas não coincidem.")
      setLoading(false)
      return
    }

    try {
      const data = {
        email,
        password,
        passwordConfirm,
        name,
      }

      await pb.collection("users").create(data)
      await pb.collection("users").authWithPassword(email, password)
      
      router.push("/onboarding") // Redirect to onboarding
    } catch (err: any) {
      console.error(err)
      let errorMsg = "Erro ao criar conta. Tente novamente."
      if (err.data && err.data.data) {
        // Formata os erros de validação do PocketBase
        const msgs = Object.entries(err.data.data)
          .map(([field, error]: [string, any]) => `${field}: ${error.message}`)
          .join(" | ")
        if (msgs) errorMsg = msgs
      } else if (err.message) {
        errorMsg = err.message
      }
      setError(errorMsg)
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
        <h1 className="text-2xl font-bold text-center mb-6">Criar Conta</h1>
        
        {error && (
          <div className="bg-red-50 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome</label>
            <input 
              type="text" 
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
              placeholder="Seu nome"
              required
            />
          </div>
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
              minLength={8}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Confirmar Senha</label>
            <input 
              type="password" 
              value={passwordConfirm}
              onChange={(e) => setPasswordConfirm(e.target.value)}
              className="w-full p-3 rounded-lg border border-[var(--border)] bg-[var(--card)]"
              placeholder="••••••••"
              required
              minLength={8}
            />
          </div>
          <button 
            type="submit" 
            disabled={loading}
            className="w-full p-3 rounded-lg bg-[var(--accent)] text-white font-bold transition-opacity hover:opacity-90 disabled:opacity-50 mt-2"
          >
            {loading ? "Criando..." : "Criar Conta"}
          </button>
        </form>
        
        <p className="text-center mt-6 text-sm text-[var(--muted)]">
          Já tem uma conta? <Link href="/login" className="text-[var(--accent)] font-semibold">Entrar</Link>
        </p>
      </div>
    </div>
  )
}
