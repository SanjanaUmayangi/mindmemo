"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Edit3, Trash2, Save, X, MessageCircle, Upload, Sparkles } from "lucide-react"
import { updateJournalEntry } from "@/lib/api" // Import API service
// Import the necessary types
import type { JournalEntryType, MoodOption, StickerType } from "@/app/types/journal" // Corrected import path
import Image from "next/image" // Import Image component

interface JournalEntryProps {
  entry: JournalEntryType
  onUpdate: () => void
  onDelete: () => void
  onClose: () => void
}

const moodOptions: MoodOption[] = [
  { value: "happy", emoji: "😊", label: "Happy" },
  { value: "neutral", emoji: "😐", label: "Neutral" },
  { value: "sad", emoji: "😔", label: "Sad" },
  { value: "angry", emoji: "😠", label: "Angry" },
  { value: "anxious", emoji: "😰", label: "Anxious" },
  { value: "excited", emoji: "🤩", label: "Excited" },
]

const stickerEmojis: string[] = [
  "😊",
  "😢",
  "😠",
  "😰",
  "🤩",
  "🥰",
  "⭐",
  "❤️",
  "🌈",
  "🌟",
  "🎉",
  "🔥",
  "💝",
  "🌸",
  "🦋",
  "🌺",
]

export default function JournalEntry({ entry, onUpdate, onDelete, onClose }: JournalEntryProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editedTitle, setEditedTitle] = useState(entry.title)
  const [editedContent, setEditedContent] = useState(entry.content)
  const [selectedMood, setSelectedMood] = useState(entry.mood)
  const [isSaving, setIsSaving] = useState(false)
  const [editedImages, setEditedImages] = useState<string[]>(entry.images || [])
  const [editedDrawings, setEditedDrawings] = useState<string | undefined>(entry.drawings)
  const [editedStickers, setEditedStickers] = useState<StickerType[]>(entry.stickers || []) // Explicitly type stickers
  const [wantsFeedback, setWantsFeedback] = useState(entry.hasAiFeedback || false)

  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const colors = ["#EC4899", "#8B5CF6", "#3B82F6", "#C084FC", "#F472B6", "#60A5FA", "#A78BFA", "#06B6D4"]
  const [brushColor, setBrushColor] = useState("#EC4899")
  const [brushSize, setBrushSize] = useState(3)
  const [isDrawing, setIsDrawing] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = canvas.offsetWidth
    canvas.height = 300

    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    // Load existing drawing if available
    if (editedDrawings) {
      const img = new window.Image() // Use window.Image to avoid implicit any
      img.crossOrigin = "anonymous" // Set crossOrigin for images drawn to canvas
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      }
      img.src = editedDrawings
    }
  }, [editedDrawings, isEditing])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          setEditedImages((prev) => [...prev, result])
        }
        reader.readAsDataURL(file)
      }
    })

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const removeImage = (index: number) => {
    setEditedImages((prev) => prev.filter((_, i) => i !== index))
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isEditing) return // Only draw in edit mode
    const canvas = canvasRef.current
    if (!canvas) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    setIsDrawing(true)
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.beginPath()
    ctx.moveTo(x, y)
  }

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !isEditing) return
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const rect = canvas.getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top

    ctx.lineWidth = brushSize
    ctx.strokeStyle = brushColor
    ctx.lineTo(x, y)
    ctx.stroke()
  }

  const stopDrawing = () => {
    setIsDrawing(false)
    if (canvasRef.current) {
      setEditedDrawings(canvasRef.current.toDataURL()) // Save drawing to state
    }
  }

  const clearCanvas = () => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    setEditedDrawings(undefined)
    setEditedStickers([])
  }

  const addSticker = (emoji: string) => {
    const newSticker: StickerType = {
      // Explicitly type newSticker
      id: Date.now().toString(),
      emoji,
      x: Math.random() * 200 + 50,
      y: Math.random() * 150 + 50,
    }
    setEditedStickers((prev) => [...prev, newSticker])
  }

  const handleSave = async () => {
    if (!editedTitle.trim() || !editedContent.trim()) {
      alert("Please fill in both title and content")
      return
    }

    setIsSaving(true)

    const selectedMoodData = moodOptions.find((m) => m.value === selectedMood) || moodOptions[0]

    const updatedEntryData: Partial<JournalEntryType> = {
      // Explicitly type updatedEntryData
      title: editedTitle,
      content: editedContent,
      mood: selectedMood,
      moodEmoji: selectedMoodData.emoji,
      date: entry.date,
      time: entry.time,
      hasAiFeedback: wantsFeedback,
      stickers: editedStickers.length > 0 ? editedStickers : undefined,
      drawings: editedDrawings,
      images: editedImages.length > 0 ? editedImages : undefined,
    }

    try {
      await updateJournalEntry(entry._id, updatedEntryData)

      setIsSaving(false)
      alert("Journal entry updated successfully! 🎉")
      onUpdate()
      setIsEditing(false)
      onClose()
    } catch (error: unknown) {
      console.error("Error updating entry:", error)
      setIsSaving(false)
      if (error instanceof Error) {
        alert(`Error: ${error.message}`)
      } else {
        alert("An unknown error occurred while updating the entry.")
      }
    }
  }

  const handleCancel = () => {
    setEditedTitle(entry.title)
    setEditedContent(entry.content)
    setSelectedMood(entry.mood)
    setEditedImages(entry.images || [])
    setEditedDrawings(entry.drawings)
    setEditedStickers(entry.stickers || [])
    setWantsFeedback(entry.hasAiFeedback || false)
    setIsEditing(false)
  }

  return (
    <div className="card w-100">
      <div className="card-header d-flex flex-row align-items-center justify-content-between pb-2">
        <div className="d-flex align-items-center gap-3">
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="form-control form-control-lg fw-semibold"
              placeholder="Entry title..."
            />
          ) : (
            <h5 className="card-title h5 mb-0">{entry.title}</h5>
          )}
          <div className="d-flex align-items-center gap-2">
            <span className="fs-4">{entry.moodEmoji}</span>
            <span className="badge bg-secondary text-xs">{moodOptions.find((m) => m.value === entry.mood)?.label}</span>
          </div>
        </div>
        <div className="d-flex align-items-center gap-2">
          <span className="small text-muted">{entry.date}</span>
          {!isEditing ? (
            <>
              <button
                className="btn btn-link btn-sm text-blue-600 hover-bg-blue-50 p-1"
                onClick={() => setIsEditing(true)}
              >
                <Edit3 size={16} />
              </button>
              <button className="btn btn-link btn-sm text-danger hover-bg-danger-subtle p-1" onClick={onDelete}>
                <Trash2 size={16} />
              </button>
            </>
          ) : (
            <>
              <button
                className="btn btn-link btn-sm text-success hover-bg-success-subtle p-1"
                onClick={handleSave}
                disabled={isSaving}
              >
                {isSaving ? <Sparkles size={16} className="animate-spin" /> : <Save size={16} />}
              </button>
              <button className="btn btn-link btn-sm text-muted hover-bg-secondary-subtle p-1" onClick={handleCancel}>
                <X size={16} />
              </button>
            </>
          )}
        </div>
      </div>

      <div className="card-body space-y-4">
        {isEditing ? (
          <div className="space-y-4">
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              placeholder="Write your thoughts here... Ask questions for personalized advice!"
              className="form-control min-h-[120px] resize-none"
              rows={6}
            />

            <div className="mb-3">
              <label className="form-label small fw-medium">How are you feeling?</label>
              <div className="d-flex flex-wrap gap-2">
                {moodOptions.map((mood) => (
                  <button
                    key={mood.value}
                    className={`btn btn-sm d-flex align-items-center gap-1 ${
                      selectedMood === mood.value
                        ? "btn-primary bg-gradient-to-r-pink-purple-blue text-white border-0"
                        : "btn-outline-secondary border-purple-200 text-purple-600 hover-bg-purple-50"
                    }`}
                    onClick={() => setSelectedMood(mood.value)}
                  >
                    <span>{mood.emoji}</span>
                    <span>{mood.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Image Upload and Preview */}
            {editedImages.length > 0 && (
              <div className="row row-cols-2 g-3 p-3 bg-gradient-to-r-pink-purple-light rounded-3 mb-3">
                {editedImages.map((image, index) => (
                  <div key={index} className="col position-relative" style={{ height: "120px" }}>
                    <Image
                      src={image || "/placeholder.png"}
                      alt={`Upload ${index + 1}`}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-3 shadow-sm"
                    />
                    <button
                      onClick={() => removeImage(index)}
                      className="btn btn-danger btn-sm rounded-circle position-absolute top-0 end-0 translate-middle"
                      style={{
                        width: "24px",
                        height: "24px",
                        fontSize: "0.75rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <X size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/*"
              onChange={handleImageUpload}
              className="d-none"
            />
            <button
              className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1 border-purple-200 text-purple-600 hover-bg-purple-50"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload size={16} />
              Upload Image
            </button>

            {/* Drawing Canvas */}
            <div className="position-relative mt-4">
              <canvas
                ref={canvasRef}
                className="w-100 border border-dashed border-purple-200 rounded-3 bg-white cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
              />
              {/* Stickers */}
              {editedStickers.map(
                (
                  sticker: StickerType, // Explicitly type sticker
                ) => (
                  <div
                    key={sticker.id}
                    className="position-absolute fs-4 cursor-grab user-select-none hover-scale-110 transition-transform"
                    style={{ left: sticker.x, top: sticker.y }}
                    draggable
                    onDragEnd={(e) => {
                      const rect = canvasRef.current?.getBoundingClientRect()
                      if (!rect) return

                      const newX = e.clientX - rect.left - 15
                      const newY = e.clientY - rect.top - 15

                      setEditedStickers((prev) =>
                        prev.map((s) => (s.id === sticker.id ? { ...s, x: newX, y: newY } : s)),
                      )
                    }}
                  >
                    {sticker.emoji}
                  </div>
                ),
              )}
            </div>
            {/* Drawing Tools */}
            <div className="d-flex flex-wrap align-items-center gap-3 p-3 bg-gradient-to-r-purple-blue-light rounded-3 mt-3">
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-medium">Colors:</span>
                {colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setBrushColor(color)}
                    className={`btn btn-sm rounded-circle border ${
                      brushColor === color ? "border-dark" : "border-secondary"
                    }`}
                    style={{ width: "28px", height: "28px", backgroundColor: color }}
                  />
                ))}
              </div>
              <div className="d-flex align-items-center gap-2">
                <span className="small fw-medium">Size:</span>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={brushSize}
                  onChange={(e) => setBrushSize(Number(e.target.value))}
                  className="form-range w-auto"
                  style={{ width: "80px" }}
                />
                <span className="small">{brushSize}px</span>
              </div>
              <button
                className="btn btn-outline-secondary btn-sm border-purple-200 text-purple-600 hover-bg-purple-50"
                onClick={clearCanvas}
              >
                Clear Canvas
              </button>
            </div>
            {/* Sticker Palette */}
            <div className="p-3 bg-gradient-to-r-pink-purple-light rounded-3 mt-3">
              <div className="d-grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(40px, 1fr))" }}>
                {stickerEmojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => addSticker(emoji)}
                    className="btn btn-light fs-4 p-2 hover-bg-white rounded-3"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* AI Feedback Option */}
            <div className="d-flex align-items-center gap-3 p-3 bg-gradient-to-r-purple-pink-light rounded-3 mt-4">
              <input
                type="checkbox"
                id="wantsFeedbackEdit"
                checked={wantsFeedback}
                onChange={(e) => setWantsFeedback(e.target.checked)}
                className="form-check-input"
                style={{ width: "1.25rem", height: "1.25rem" }}
              />
              <label
                htmlFor="wantsFeedbackEdit"
                className="form-check-label small fw-medium text-purple-800 d-flex align-items-center gap-2"
              >
                <MessageCircle size={16} />I want AI feedback and tips for this entry
              </label>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-secondary whitespace-pre-wrap leading-relaxed">
              {entry.content || "No content yet. Click edit to add your thoughts!"}
            </p>

            {entry.images && entry.images.length > 0 && (
              <div className="row row-cols-2 g-2 my-3">
                {entry.images.map((image: string, index: number) => (
                  <div key={index} className="col position-relative" style={{ height: "120px" }}>
                    {" "}
                    {/* Add height to parent for fill */}
                    <Image
                      src={image || "/placeholder.png"}
                      alt={`Entry image ${index + 1}`}
                      layout="fill"
                      objectFit="cover"
                      className="rounded-3"
                    />
                  </div>
                ))}
              </div>
            )}

            {entry.drawings && (
              <div className="mt-4 position-relative" style={{ height: "300px" }}>
                {" "}
                {/* Add height to parent for fill */}
                <Image
                  src={entry.drawings || "/placeholder.png"}
                  alt="Journal Drawing"
                  layout="fill"
                  objectFit="contain" // Use contain for drawings to preserve aspect ratio
                  className="rounded-3 border border-purple-200"
                />
              </div>
            )}

            {entry.stickers && entry.stickers.length > 0 && (
              <div className="d-flex flex-wrap gap-2 mt-3">
                {entry.stickers.map((sticker) => (
                  <span key={sticker.id} className="fs-4">
                    {sticker.emoji}
                  </span>
                ))}
              </div>
            )}

            {entry.aiResponse && (
              <div className="bg-gradient-to-r-purple-pink-light p-3 rounded-3 border-start border-4 border-purple-400 mt-4">
                <div className="d-flex align-items-start gap-2">
                  <MessageCircle size={20} className="text-purple-600 mt-1 flex-shrink-0" />
                  <div>
                    <h6 className="fw-medium text-purple-800 mb-1">AI Insight</h6>
                    <p className="text-purple-700 small mb-0" style={{ lineHeight: "1.6" }}>
                      {entry.aiResponse}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {isSaving && (
          <div className="d-flex align-items-center justify-content-center py-3">
            <div className="d-flex align-items-center gap-2 text-purple-600">
              <Sparkles size={20} className="animate-spin" />
              <span className="small">AI is analyzing your entry...</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
