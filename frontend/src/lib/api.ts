const API_BASE_URL = "http://localhost:5000/api" // Base URL for your backend API


// Helper to get the token from localStorage (or cookies if you prefer)
const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("token")
  }
  return null
}

// Helper to set the token in localStorage
const setAuthToken = (token: string) => {
  if (typeof window !== "undefined") {
    localStorage.setItem("token", token)
  }
}

// Helper to remove the token from localStorage
const removeAuthToken = () => {
  if (typeof window !== "undefined") {
    localStorage.removeItem("token")
  }
}

// Import the newly defined types
import type { AuthCredentials, JournalEntryType } from "@/app/types/journal"

// Generic authenticated fetch wrapper
const authenticatedFetch = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken()
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>), // Cast options.headers to Record<string, string>
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: "include",
  })

  if (!response.ok) {
    const errorData = await response.json()
    if (response.status === 401) {
      removeAuthToken()
      if (typeof window !== "undefined") {
        window.location.href = "/auth"
      }
    }
    throw new Error(errorData.message || "An error occurred")
  }
  return response.json()
}

// --- Authentication API Calls ---
export const registerUser = async (userData: AuthCredentials) => {
  const response = await fetch(`${API_BASE_URL}/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
    credentials: "include",
  })
  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || "Registration failed")
  }
  const data = await response.json()
  setAuthToken(data.token)
  return data
}

export const loginUser = async (credentials: AuthCredentials) => {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
    credentials: "include",
  })
  if (!response.ok) {
    const errorData = await response.json()
    throw new Error(errorData.error || "Login failed")
  }
  const data = await response.json()
  setAuthToken(data.token)
  return data
}

export const checkAuthStatus = async () => {
  try {
    const data = await authenticatedFetch(`${API_BASE_URL}/auth/me`)
    return data.data // Returns user data if authenticated
  } catch (error) {
    console.error("Auth check failed:", error)
    removeAuthToken() // Clear token if check fails
    return null
  }
}

// --- Journal Entry API Calls ---
export const fetchJournalEntries = async () => {
  return authenticatedFetch(`${API_BASE_URL}/journal`)
}

export const createJournalEntry = async (entryData: Omit<JournalEntryType, "_id" | "createdAt" | "aiResponse">) => {
  return authenticatedFetch(`${API_BASE_URL}/journal`, {
    method: "POST",
    body: JSON.stringify(entryData),
  })
}

export const updateJournalEntry = async (id: string, entryData: Partial<JournalEntryType>) => {
  return authenticatedFetch(`${API_BASE_URL}/journal/${id}`, {
    method: "PUT", // Backend uses PUT for update
    body: JSON.stringify(entryData),
  })
}

export const deleteJournalEntry = async (id: string) => {
  return authenticatedFetch(`${API_BASE_URL}/journal/${id}`, {
    method: "DELETE",
  })
}

export { removeAuthToken } // Export for logout
