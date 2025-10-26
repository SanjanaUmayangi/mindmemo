"use client"

import { useMemo } from "react"
import { Dropdown } from "react-bootstrap" // Using react-bootstrap for Dropdown
// Import the JournalEntryType from the new types file
import type { JournalEntryType } from "@/app/types/journal"

// Update AnalyticsProps to use JournalEntryType
// Replace the existing `AnalyticsProps` interface with this updated version
interface AnalyticsProps {
  entries: JournalEntryType[]
}

export default function Analytics({ entries }: AnalyticsProps) {
  const analytics = useMemo(() => {
    if (entries.length === 0) {
      return {
        totalEntries: 0,
        moodDistribution: {},
        weeklyStats: {},
        moodCounts: [],
      }
    }

    // Mood distribution with emojis
    const moodCounts = entries.reduce(
      (acc, entry) => {
        const key = `${entry.mood}|${entry.moodEmoji}`
        acc[key] = (acc[key] || 0) + 1
        return acc
      },
      {} as Record<string, number>,
    )

    // Weekly stats (entries per day of week)
    const weeklyStats = entries.reduce(
      (acc, entry) => {
        const dayOfWeek = new Date(entry.date).getDay()
        acc[dayOfWeek] = (acc[dayOfWeek] || 0) + 1
        return acc
      },
      {} as Record<number, number>,
    )

    // Convert mood counts to array for bar chart
    const moodCountsArray = Object.entries(moodCounts)
      .map(([key, count]) => {
        const [mood, emoji] = key.split("|")
        return { mood, emoji, count }
      })
      .sort((a, b) => b.count - a.count)

    return {
      totalEntries: entries.length,
      moodDistribution: moodCounts,
      weeklyStats,
      moodCounts: moodCountsArray,
    }
  }, [entries])

  const weekDays = ["S", "M", "T", "W", "T", "F", "S"]
  const maxWeeklyCount = Math.max(...Object.values(analytics.weeklyStats), 1)

  // Update moodLabels to use MoodOption type
  // Replace the existing `moodLabels` object with this updated version
  const moodLabels: { [key: string]: string } = {
    happy: "Happy",
    neutral: "Neutral",
    sad: "Sad",
    angry: "Angry",
    anxious: "Anxious",
    excited: "Excited",
  }

  if (entries.length === 0) {
    return (
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-body text-center py-5">
          <div className="mb-4" style={{ fontSize: "5rem" }}>
            📊
          </div>
          <h3 className="h5 fw-bold text-secondary mb-3">No data yet</h3>
          <p className="text-muted mx-auto" style={{ maxWidth: "400px" }}>
            Start writing journal entries to see your mood analytics and track your emotional journey!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Mood Statistics Bar Chart */}
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">Mood Statistics</h5>
          <Dropdown>
            <Dropdown.Toggle
              variant="outline-secondary"
              id="dropdown-basic"
              className="border-purple-200 text-purple-600"
            >
              All
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item href="#/action-1">All</Dropdown.Item>
              <Dropdown.Item href="#/action-2">Week</Dropdown.Item>
              <Dropdown.Item href="#/action-3">Month</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        <div className="card-body">
          <div
            className="d-flex align-items-end justify-content-center gap-2"
            style={{
              height: "192px",
              background: "linear-gradient(to top, var(--purple-50), transparent)",
              borderRadius: "0.5rem",
              padding: "1rem",
            }}
          >
            {analytics.moodCounts.map((item, index) => {
              const height = (item.count / Math.max(...analytics.moodCounts.map((m) => m.count))) * 100
              const colors = [
                "linear-gradient(to top, #ec4899, #db2777)", // Pink
                "linear-gradient(to top, #a855f7, #9333ea)", // Purple
                "linear-gradient(to top, #3b82f6, #2563eb)", // Blue
                "linear-gradient(to top, #6366f1, #4f46e5)", // Indigo
                "linear-gradient(to top, #c084fc, #a78bfa)", // Violet
                "linear-gradient(to top, #f472b6, #e879f9)", // Fuchsia
                "linear-gradient(to top, #fb7185, #f43f5e)", // Rose
                "linear-gradient(to top, #06b6d4, #0891b2)", // Cyan
              ]
              return (
                <div key={index} className="d-flex flex-column align-items-center gap-2">
                  <div className="small fw-medium text-secondary">{item.count}</div>
                  <div
                    className="rounded-top"
                    style={{
                      width: "32px",
                      height: `${Math.max(height, 10)}%`,
                      background: colors[index % colors.length],
                      transition: "all 0.5s ease-in-out",
                    }}
                  ></div>
                  <div className="fs-4">{item.emoji}</div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Mood Percentage Pie Chart */}
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">Mood Percentage</h5>
          <Dropdown>
            <Dropdown.Toggle
              variant="outline-secondary"
              id="dropdown-basic"
              className="border-purple-200 text-purple-600"
            >
              Last 1 week
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item href="#/action-1">Last 1 week</Dropdown.Item>
              <Dropdown.Item href="#/action-2">Last 1 month</Dropdown.Item>
              <Dropdown.Item href="#/action-3">All time</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        <div className="card-body">
          <div className="d-flex align-items-center justify-content-between">
            {/* Legend */}
            <div className="d-flex flex-column gap-3">
              {analytics.moodCounts.slice(0, 3).map((item, index) => {
                const percentage = ((item.count / analytics.totalEntries) * 100).toFixed(0)
                const colors = ["bg-blue-500", "bg-purple-500", "bg-pink-500"]
                return (
                  <div key={index} className="d-flex align-items-center gap-2">
                    <div className={`rounded-circle ${colors[index]}`} style={{ width: "12px", height: "12px" }}></div>
                    <span className="small fw-medium text-capitalize">
                      {moodLabels[item.mood as keyof typeof moodLabels]}: {item.count}
                    </span>
                  </div>
                )
              })}
            </div>

            {/* Pie Chart Representation */}
            <div className="position-relative" style={{ width: "128px", height: "128px" }}>
              <div className="w-100 h-100 rounded-circle bg-gradient-to-r-blue-pink d-flex align-items-center justify-content-center">
                <div
                  className="rounded-circle bg-white d-flex align-items-center justify-content-center"
                  style={{ width: "64px", height: "64px" }}
                >
                  <div className="text-center">
                    {analytics.moodCounts.slice(0, 3).map((item, index) => {
                      const percentage = ((item.count / analytics.totalEntries) * 100).toFixed(0)
                      return (
                        <div key={index} className="small fw-bold text-purple-600">
                          {percentage}%
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Diary Statistics */}
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">Diary Statistics</h5>
          <div className="small text-muted">
            <span>8/3 - 8/10</span>
          </div>
        </div>
        <div className="card-body">
          <div className="d-flex justify-content-center gap-4">
            {weekDays.map((day, index) => {
              const count = analytics.weeklyStats[index] || 0
              const isActive = count > 0
              return (
                <div key={index} className="d-flex flex-column align-items-center gap-2">
                  <div
                    className={`rounded-circle d-flex align-items-center justify-content-center fs-5 fw-bold ${
                      isActive ? "bg-gradient-to-r-purple-blue text-white" : "bg-secondary-subtle text-muted"
                    }`}
                    style={{ width: "48px", height: "48px" }}
                  >
                    {count}
                  </div>
                  <span className="small fw-medium text-secondary">{day}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {/* Mood Stability */}
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">Mood Stability</h5>
          <Dropdown>
            <Dropdown.Toggle
              variant="outline-secondary"
              id="dropdown-basic"
              className="border-purple-200 text-purple-600"
            >
              Last 1 week
            </Dropdown.Toggle>
            <Dropdown.Menu>
              <Dropdown.Item href="#/action-1">Last 1 week</Dropdown.Item>
              <Dropdown.Item href="#/action-2">Last 1 month</Dropdown.Item>
            </Dropdown.Menu>
          </Dropdown>
        </div>
        <div className="card-body text-center py-4">
          <div className="fs-1 mb-3">📈</div>
          <p className="text-secondary mb-2">Good Mood trend every week & month</p>
          <div className="d-flex justify-content-center gap-3 mt-3">
            <span className="badge bg-success-subtle text-success fw-medium py-2 px-3 rounded-pill">Stable</span>
            <span className="badge bg-info-subtle text-info fw-medium py-2 px-3 rounded-pill">Improving</span>
          </div>
        </div>
      </div>
    </div>
  )
}
