"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import pb from "@/lib/pocketbase"
import { AuthModel } from "pocketbase"

interface AuthContextType {
  user: AuthModel | null
  setUser: (user: AuthModel | null) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  setUser: () => {},
  logout: () => {},
})

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthModel | null>(pb.authStore.model)

  useEffect(() => {
    // Listen to changes in the auth store (login/logout/refresh)
    return pb.authStore.onChange((token, model) => {
      setUser(model)
    })
  }, [])

  const logout = () => {
    pb.authStore.clear()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, setUser, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
