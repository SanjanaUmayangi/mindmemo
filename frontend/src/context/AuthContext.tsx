"use client"

import type React from "react"
import { createContext, useState, useEffect, useContext, useCallback } from "react"
import { loginUser, registerUser, checkAuthStatus, removeAuthToken } from "@/lib/api"
import { useRouter } from "next/navigation"
import type { AuthCredentials, User } from "@/app/types/journal" // Corrected import path

interface AuthContextType {
  user: User | null
  loading: boolean
  login: (credentials: AuthCredentials) => Promise<void>
  register: (userData: AuthCredentials) => Promise<void> // Changed to AuthCredentials
  logout: () => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  const loadUser = useCallback(async () => {
    try {
      const userData = await checkAuthStatus()
      if (userData) {
        setUser(userData)
      } else {
        setUser(null)
      }
    } catch (error) {
      console.error("Failed to load user:", error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const login = async (credentials: AuthCredentials) => {
    setLoading(true)
    try {
      const data = await loginUser(credentials)
      setUser(data.user)
      router.push("/")
    } catch (error: unknown) {
      if (error instanceof Error) {
        alert(error.message)
      } else {
        alert("An unknown error occurred during login.")
      }
      setUser(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const register = async (userData: AuthCredentials) => {
    setLoading(true)
    try {
      const data = await registerUser(userData)
      setUser(data.user)
      router.push("/")
    } catch (error: unknown) {
      if (error instanceof Error) {
        alert(error.message)
      } else {
        alert("An unknown error occurred during registration.")
      }
      setUser(null)
      throw error
    } finally {
      setLoading(false)
    }
  }

  const logout = () => {
    removeAuthToken()
    setUser(null)
    router.push("/auth")
  }

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
