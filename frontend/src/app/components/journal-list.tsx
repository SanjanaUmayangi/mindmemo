"use client"

import { useState } from "react"
import { Eye, Edit3, Trash2, MessageCircle, Calendar, Clock } from "lucide-react"
import { Modal } from "react-bootstrap" // Using react-bootstrap Modal
import JournalEntry from "./journal-entry" // Import the JournalEntry component
import { deleteJournalEntry } from "@/lib/api" // Import API service
// Import the JournalEntryType from the new types file
import type { JournalEntryType } from "@/app/types/journal"

// Update JournalListProps to use JournalEntryType
// Replace the existing `JournalListProps` interface with this updated version
interface JournalListProps {
  entries: JournalEntryType[]
  onUpdate: () => void
  onDelete: () => void
}

export default function JournalList({ entries, onUpdate, onDelete }: JournalListProps) {
  // Update handleViewEntry and selectedEntry state to use JournalEntryType
  // Replace the existing `selectedEntry` state and `handleViewEntry` function with this updated version
  const [selectedEntry, setSelectedEntry] = useState<JournalEntryType | null>(null)
  const [showModal, setShowModal] = useState(false)

  // Update handleDelete to handle errors with unknown type
  // Replace the existing `handleDelete` function with this updated version
  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this entry?")) return
    try {
      await deleteJournalEntry(id)
      alert("Entry deleted successfully!")
      onDelete()
    } catch (error: unknown) {
      // Use unknown for caught errors
      console.error("Failed to delete entry:", error)
      if (error instanceof Error) {
        // Type guard to safely access error.message
        alert(`Error deleting entry: ${error.message}`)
      } else {
        alert("An unknown error occurred while deleting the entry.")
      }
    }
  }

  const handleViewEntry = (entry: JournalEntryType) => {
    setSelectedEntry(entry)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedEntry(null)
  }

  if (entries.length === 0) {
    return (
      <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow">
        <div className="card-body text-center py-5">
          <div className="mb-4" style={{ fontSize: "5rem" }}>
            📝
          </div>
          <h3 className="h5 fw-bold text-secondary mb-3">No entries yet</h3>
          <p className="text-muted mb-4 mx-auto" style={{ maxWidth: "400px" }}>
            Start your mindful journey by creating your first journal entry. Express your thoughts, feelings, and
            creativity!
          </p>
          <button
            onClick={() => (window.location.href = "/create-entry")}
            className="btn btn-lg bg-gradient-to-r-pink-purple-blue text-white border-0 px-4 py-2"
          >
            Create First Entry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="h4 fw-bold text-gradient-pink-purple-blue mb-0">My Journal Entries</h2>
        <span className="badge bg-purple-100 text-purple-700 py-2 px-3 rounded-pill">{entries.length} entries</span>
      </div>

      <div className="row row-cols-1 g-4">
        {entries.map((entry) => (
          <div key={entry._id} className="col">
            <div className="card bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm border-0 custom-shadow hover-shadow-lg transition-all duration-300">
              <div className="card-header d-flex align-items-start justify-content-between pb-2">
                <div className="d-flex align-items-center">
                  <span className="fs-3 me-3">{entry.moodEmoji}</span>
                  <div>
                    <h3 className="h5 fw-semibold text-secondary mb-1">{entry.title}</h3>
                    <div className="d-flex align-items-center gap-3 small text-muted mt-1">
                      <div className="d-flex align-items-center">
                        <Calendar size={12} className="me-1" />
                        <span>{new Date(entry.date).toLocaleDateString()}</span>
                      </div>
                      <div className="d-flex align-items-center">
                        <Clock size={12} className="me-1" />
                        <span>{entry.time}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2">
                  {entry.hasAiFeedback && (
                    <span className="badge bg-gradient-to-r-purple-pink text-white small py-1 px-2">
                      <MessageCircle size={12} className="me-1" />
                      AI Feedback
                    </span>
                  )}

                  <button
                    className="btn btn-link text-purple-600 hover-bg-purple-50 p-1"
                    onClick={() => handleViewEntry(entry)}
                  >
                    <Eye size={16} />
                  </button>

                  {/* Edit button will now open the JournalEntry component in edit mode */}
                  <button
                    className="btn btn-link text-blue-600 hover-bg-blue-50 p-1"
                    onClick={() => {
                      setSelectedEntry(entry)
                      setShowModal(true) // Open modal
                      // JournalEntry component will handle setting its own edit state
                    }}
                  >
                    <Edit3 size={16} />
                  </button>

                  <button
                    className="btn btn-link text-danger hover-bg-danger-subtle p-1"
                    onClick={() => handleDelete(entry._id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="card-body pt-0">
                <p className="text-secondary text-truncate-2-lines" style={{ lineHeight: "1.6" }}>
                  {entry.content}
                </p>

                {entry.hasAiFeedback && entry.aiResponse && (
                  <div className="mt-3 p-3 bg-gradient-to-r-purple-pink-light rounded-3">
                    <div className="d-flex align-items-center gap-2 small">
                      <MessageCircle size={16} className="text-purple-600" />
                      <span className="text-purple-700 fw-medium">AI provided personalized feedback</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* View/Edit Entry Modal */}
      {selectedEntry && (
        <Modal show={showModal} onHide={handleCloseModal} size="lg" centered scrollable>
          <Modal.Header closeButton>
            <Modal.Title className="d-flex align-items-center gap-2">
              <span className="fs-4">{selectedEntry.moodEmoji}</span>
              <span>{selectedEntry.title}</span>
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <JournalEntry
              entry={selectedEntry}
              onUpdate={onUpdate} // Pass parent's onUpdate to re-fetch
              onDelete={() => {
                // Custom onDelete for modal to close after delete
                handleDelete(selectedEntry._id)
                handleCloseModal()
              }}
              onClose={handleCloseModal} // Pass close handler
            />
          </Modal.Body>
        </Modal>
      )}
    </div>
  )
}
