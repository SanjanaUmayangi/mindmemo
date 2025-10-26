"use client"

import { useState } from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { Tooltip, OverlayTrigger, type TooltipProps } from "react-bootstrap" // Import TooltipProps
// Import the JournalEntryType from the new types file
import type { JournalEntryType } from "@/app/types/journal"

// Update CalendarViewProps to use JournalEntryType
// Replace the existing `CalendarViewProps` interface with this updated version
interface CalendarViewProps {
  entries: JournalEntryType[]
}

export default function CalendarView({ entries }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (date: Date) => {
    // getDay() returns 0 for Sunday, 1 for Monday, etc.
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay()
  }

  const formatDate = (year: number, month: number, day: number) => {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`
  }

  const getEntriesForDate = (dateString: string) => {
    return entries.filter((entry) => entry.date === dateString)
  }

  const navigateMonth = (direction: "prev" | "next") => {
    setCurrentDate((prev) => {
      const newDate = new Date(prev)
      if (direction === "prev") {
        newDate.setMonth(prev.getMonth() - 1)
      } else {
        newDate.setMonth(prev.getMonth() + 1)
      }
      return newDate
    })
  }

  const daysInMonth = getDaysInMonth(currentDate)
  const firstDay = getFirstDayOfMonth(currentDate)
  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ]
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]

  const days = []

  // Empty cells for days before the first day of the month
  for (let i = 0; i < firstDay; i++) {
    days.push(null)
  }

  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(day)
  }

  // Update renderTooltip to use TooltipProps
  // Replace the existing `renderTooltip` function with this updated version
  const renderTooltip = (props: TooltipProps, day: number, dayEntries: JournalEntryType[]) => (
    <Tooltip id={`tooltip-${formatDate(currentDate.getFullYear(), currentDate.getMonth(), day || 0)}`} {...props}>
      {dayEntries.length > 0 ? (
        <div className="p-2">
          <p className="fw-medium mb-1">
            {dayEntries.length} entries on {day}/{currentDate.getMonth() + 1}
          </p>
          {dayEntries.map((entry, idx) => (
            <div key={idx} className="d-flex align-items-center gap-2 small">
              <span>{entry.moodEmoji}</span>
              <span className="text-truncate" style={{ maxWidth: "120px" }}>
                {entry.title}
              </span>
              <span className="text-muted">({entry.time})</span>
            </div>
          ))}
        </div>
      ) : (
        <p className="p-2 mb-0">
          No entries on {day}/{currentDate.getMonth() + 1}
        </p>
      )}
    </Tooltip>
  )

  return (
    <div className="space-y-4">
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header d-flex align-items-center justify-content-between">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">
            {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
          </h5>
          <div className="d-flex align-items-center gap-2">
            <button
              className="btn btn-outline-secondary btn-sm border-purple-300 text-purple-600 hover-bg-purple-50"
              onClick={() => navigateMonth("prev")}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              className="btn btn-outline-secondary btn-sm border-purple-300 text-purple-600 hover-bg-purple-50"
              onClick={() => navigateMonth("next")}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
        <div className="card-body">
          <div className="row row-cols-7 g-2 mb-3">
            {dayNames.map((day) => (
              <div key={day} className="col text-center small fw-medium text-muted py-2">
                {day}
              </div>
            ))}
          </div>

          <div className="row row-cols-7 g-2">
            {days.map((day, index) => {
              if (day === null) {
                return <div key={index} className="col" style={{ height: "80px" }}></div>
              }

              const dateString = formatDate(currentDate.getFullYear(), currentDate.getMonth(), day)
              const dayEntries = getEntriesForDate(dateString)
              const isToday = dateString === new Date().toISOString().split("T")[0]

              return (
                <div key={day} className="col">
                  <OverlayTrigger
                    placement="top"
                    delay={{ show: 250, hide: 400 }}
                    overlay={(props) => renderTooltip(props, day, dayEntries)}
                  >
                    <div
                      className={`
                        h-100 border rounded-3 p-2 d-flex flex-column align-items-center justify-content-center position-relative
                        ${isToday ? "border-purple-500 bg-gradient-to-br-pink-purple-blue" : "border-secondary-subtle"}
                        ${dayEntries.length > 0 ? "bg-gradient-to-r-purple-pink-light" : "bg-white"}
                        hover-bg-gradient-to-r-purple-pink-light transition-all cursor-pointer
                      `}
                      style={{ minHeight: "80px" }}
                    >
                      <span className={`small fw-medium ${isToday ? "text-purple-700" : "text-secondary"}`}>{day}</span>

                      {dayEntries.length > 0 && (
                        <div className="d-flex flex-wrap justify-content-center gap-1 mt-1">
                          {dayEntries.slice(0, 3).map((entry, idx) => (
                            <span key={idx} className="fs-5">
                              {entry.moodEmoji}
                            </span>
                          ))}
                          {dayEntries.length > 3 && (
                            <span className="small text-purple-600 fw-medium">+{dayEntries.length - 3}</span>
                          )}
                        </div>
                      )}

                      {dayEntries.length > 0 && (
                        <div className="position-absolute top-0 end-0 w-2 h-2 bg-gradient-to-r-pink-purple rounded-circle mt-1 me-1"></div>
                      )}
                    </div>
                  </OverlayTrigger>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-header">
          <h5 className="card-title h4 text-gradient-pink-purple-blue mb-0">Mood Legend</h5>
        </div>
        <div className="card-body">
          <div className="row row-cols-2 row-cols-md-4 g-3">
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😊</span>
              <span className="small">Happy</span>
            </div>
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😐</span>
              <span className="small">Neutral</span>
            </div>
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😔</span>
              <span className="small">Sad</span>
            </div>
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😠</span>
              <span className="small">Angry</span>
            </div>
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😢</span>
              <span className="small">Anxious</span>
            </div>
            <div className="col d-flex align-items-center gap-2">
              <span className="fs-4">😰</span>
              <span className="small">Excited</span>
            </div>
            {/* Removed 'lovely' as it's not in backend enum */}
          </div>
        </div>
      </div>
    </div>
  )
}
