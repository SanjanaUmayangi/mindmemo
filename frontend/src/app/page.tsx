"use client"

import { useState, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Calendar, PlusCircle, BarChart3, BookOpen } from "lucide-react"
import JournalList from "./components/journal-list"
import CalendarView from "./components/calendar-view"
import Analytics from "./components/analytics"
import { useAuth } from "@/context/AuthContext" // Import useAuth
import { fetchJournalEntries } from "@/lib/api" // Import API service
import type { JournalEntryType } from "@/app/types/journal" // Import the JournalEntryType from the new types file

export default function MindMemo() {
  const [entries, setEntries] = useState<JournalEntryType[]>([])
  const [currentView, setCurrentView] = useState("journal")
  const { user, loading, logout } = useAuth() // Use useAuth hook
  const router = useRouter()

  const loadEntries = useCallback(async () => {
    if (!user) return // Only fetch if user is authenticated
    try {
      const data = await fetchJournalEntries()
      setEntries(data.data) // Backend returns { success: true, data: [...] }
    } catch (error) {
      console.error("Failed to load journal entries:", error)
      alert("Failed to load journal entries. Please ensure your backend server is running and you are logged in.")
    }
  }, [user]) // Depend on user to re-fetch when auth state changes

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth") // Redirect to auth if not logged in
    } else if (user) {
      loadEntries()
    }
  }, [user, loading, router, loadEntries])

  // These functions will trigger a re-fetch in the parent after an action
  const handleUpdateEntry = () => {
    loadEntries()
  }

  const handleDeleteEntry = () => {
    loadEntries()
  }

  if (loading || !user) {
    return (
      <div className="min-vh-100 bg-gradient-to-br-pink-purple-blue d-flex align-items-center justify-content-center">
        <div className="spinner-border text-purple-600" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-vh-100 bg-gradient-to-br-pink-purple-blue">
      <header className="bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm shadow-sm border-bottom border-purple-100">
        <div className="container-fluid px-4 py-3">
          <div className="d-flex justify-content-between align-items-center">
            <div className="d-flex align-items-center">
              <div className="me-3" style={{ fontSize: "2rem" }}>
                🧠
              </div>
              <div>
                <h1 className="h4 fw-bold text-gradient-pink-purple-blue mb-0">MindMemo</h1>
                {/* Fix unescaped entities in the header */}
                <p className="small text-purple-600 mb-0">&quot;A journal that listens to your mind.&quot;</p>
              </div>
            </div>
            <div className="d-flex align-items-center">
              <button
                onClick={() => router.push("/create-entry")}
                className="btn btn-primary me-2 bg-gradient-to-r-pink-purple-blue text-white border-0"
              >
                <PlusCircle className="me-2" size={16} />
                New Entry
              </button>
              <button
                onClick={logout} // Use logout from AuthContext
                className="btn btn-outline-secondary border-purple-300 text-purple-600 hover-bg-purple-50"
              >
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="container-fluid px-4 py-4">
        <ul className="nav nav-pills mb-4 justify-content-center justify-content-lg-start bg-white bg-opacity-50 backdrop-filter backdrop-blur-sm rounded-pill p-2">
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center ${currentView === "journal" ? "active bg-gradient-to-r-pink-purple text-white" : "text-purple-600"}`}
              onClick={() => setCurrentView("journal")}
            >
              <BookOpen className="me-2" size={16} />
              Journal
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center ${currentView === "calendar" ? "active bg-gradient-to-r-purple-blue text-white" : "text-purple-600"}`}
              onClick={() => setCurrentView("calendar")}
            >
              <Calendar className="me-2" size={16} />
              Calendar
            </button>
          </li>
          <li className="nav-item">
            <button
              className={`nav-link d-flex align-items-center ${currentView === "analytics" ? "active bg-gradient-to-r-blue-pink text-white" : "text-purple-600"}`}
              onClick={() => setCurrentView("analytics")}
            >
              <BarChart3 className="me-2" size={16} />
              Analytics
            </button>
          </li>
        </ul>

        <div className="tab-content">
          {currentView === "journal" && (
            <div className="tab-pane fade show active">
              <JournalList entries={entries} onUpdate={handleUpdateEntry} onDelete={handleDeleteEntry} />
            </div>
          )}
          {currentView === "calendar" && (
            <div className="tab-pane fade show active">
              <CalendarView entries={entries} />
            </div>
          )}
          {currentView === "analytics" && (
            <div className="tab-pane fade show active">
              <Analytics entries={entries} />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
