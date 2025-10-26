"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { useRouter } from "next/navigation"
import {
  ArrowLeft,
  Save,
  ImageIcon,
  Sticker,
  Type,
  List,
  Tag,
  Mic,
  Edit3,
  MessageCircle,
  Sparkles,
  X,
} from "lucide-react"
import { createJournalEntry } from "@/lib/api" // Import API service
import { useAuth } from "@/context/AuthContext" // Import useAuth
// Import the necessary types
import type { MoodOption } from "@/app/types/journal"
import Image from "next/image" // Import Image component

// Update moodOptions to use MoodOption type
// Replace the existing `moodOptions` array with this updated version
const moodOptions: MoodOption[] = [
  { value: "happy", emoji: "😊", label: "Happy" },
  { value: "neutral", emoji: "😐", label: "Neutral" },
  { value: "sad", emoji: "😔", label: "Sad" },
  { value: "angry", emoji: "😠", label: "Angry" },
  { value: "anxious", emoji: "😰", label: "Anxious" },
  { value: "excited", emoji: "🤩", label: "Excited" },
]

// Replace the existing `stickerEmojis` array with this updated version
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

export default function CreateEntry() {
  const router = useRouter()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const { user, loading } = useAuth() // Use useAuth hook

  const [title, setTitle] = useState("")
  const [content, setContent] = useState("")
  const [selectedMood, setSelectedMood] = useState("neutral")
  const [isDrawing, setIsDrawing] = useState(false)
  const [currentTool, setCurrentTool] = useState<"text" | "draw" | "sticker">("text")
  const [brushColor, setBrushColor] = useState("#EC4899") // Pink
  const [brushSize, setBrushSize] = useState(3)
  const [stickers, setStickers] = useState<Array<{ id: string; emoji: string; x: number; y: number }>>([])
  const [wantsFeedback, setWantsFeedback] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [images, setImages] = useState<string[]>([])

  // Pink, Blue, Purple focused color palette
  const colors = ["#EC4899", "#8B5CF6", "#3B82F6", "#C084FC", "#F472B6", "#60A5FA", "#A78BFA", "#06B6D4"]

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth") // Redirect if not authenticated
      return
    }

    const canvas = canvasRef.current
    if (!canvas) return

    canvas.width = canvas.offsetWidth
    canvas.height = 300

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    ctx.lineCap = "round"
    ctx.lineJoin = "round"
    ctx.fillStyle = "white"
    ctx.fillRect(0, 0, canvas.width, canvas.height)
  }, [loading, user, router])

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files) return

    Array.from(files).forEach((file) => {
      if (file.type.startsWith("image/")) {
        const reader = new FileReader()
        reader.onload = (e) => {
          const result = e.target?.result as string
          setImages((prev) => [...prev, result])
        }
        reader.readAsDataURL(file)
      }
    })

    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index))
  }

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (currentTool !== "draw") return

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
    if (!isDrawing || currentTool !== "draw") return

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
  }

  const addSticker = (emoji: string) => {
    const newSticker = {
      id: Date.now().toString(),
      emoji,
      x: Math.random() * 200 + 50,
      y: Math.random() * 150 + 50,
    }
    setStickers((prev) => [...prev, newSticker])
  }

  // Update handleSave to handle errors with unknown type
  // Replace the existing `handleSave` function with this updated version
  const handleSave = async () => {
    if (!title.trim() || !content.trim()) {
      alert("Please fill in both title and content")
      return
    }

    setIsSaving(true)

    const selectedMoodData = moodOptions.find((m) => m.value === selectedMood) || moodOptions[0]

    const newEntryData = {
      title,
      content,
      mood: selectedMood,
      moodEmoji: selectedMoodData.emoji,
      date: new Date().toISOString().split("T")[0],
      time: new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit" }),
      hasAiFeedback: wantsFeedback,
      stickers: stickers.length > 0 ? stickers : undefined,
      drawings: canvasRef.current?.toDataURL(),
      images: images.length > 0 ? images : undefined,
    }

    try {
      await createJournalEntry(newEntryData)

      setIsSaving(false)
      alert("Journal entry saved successfully! 🎉")
      router.push("/")
    } catch (error: unknown) {
      // Use unknown for caught errors
      console.error("Error saving entry:", error)
      setIsSaving(false)
      if (error instanceof Error) {
        // Type guard to safely access error.message
        alert(`Error: ${error.message}`)
      } else {
        alert("An unknown error occurred while saving the entry.")
      }
    }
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
      <header className="bg-white bg-opacity-80 backdrop-filter backdrop-blur-sm shadow-sm border-bottom border-pink-100">
        <div className="container-fluid px-4 py-3 d-flex align-items-center justify-content-between">
          <button
            className="btn btn-link text-pink-600 hover-bg-pink-50 d-flex align-items-center"
            onClick={() => router.push("/")}
          >
            <ArrowLeft className="me-2" size={16} />
            Back
          </button>

          <div className="d-flex align-items-center">
            <span className="h5 fw-medium text-purple-800 me-2">
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <div className="fs-4">{moodOptions.find((m) => m.value === selectedMood)?.emoji || "😐"}</div>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="btn btn-primary bg-gradient-to-r-pink-purple-blue text-white px-4 border-0"
          >
            {isSaving ? (
              <>
                <Sparkles className="me-2 animate-spin" size={16} />
                Analyzing...
              </>
            ) : (
              <>
                <Save className="me-2" size={16} />
                SAVE
              </>
            )}
          </button>
        </div>
      </header>

      <main className="container-fluid px-4 py-4">
        <div className="card custom-shadow border-0 bg-white bg-opacity-90 backdrop-filter backdrop-blur-sm">
          <div className="card-body p-4">
            {/* Title Input */}
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="form-control form-control-lg border-0 border-bottom border-pink-200 rounded-0 bg-transparent mb-4"
              style={{ fontSize: "1.25rem", fontWeight: "500" }}
            />

            {/* Content Area */}
            <div className="mb-4">
              {currentTool === "text" && (
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write more here..."
                  className="form-control border-0 bg-transparent resize-none"
                  rows={8}
                  style={{ fontSize: "1.125rem", lineHeight: "1.6" }}
                ></textarea>
              )}

              {/* Image Upload and Preview */}
              {images.length > 0 && (
                <div className="row row-cols-2 g-3 p-3 bg-gradient-to-r-pink-purple-light rounded-3 mb-3">
                  {images.map((image, index) => (
                    <div key={index} className="col position-relative">
                      <Image
                        src={image || "/placeholder.png"}
                        alt={`Upload ${index + 1}`}
                        layout="fill" // Use fill to make image responsive within parent
                        objectFit="cover" // Cover the area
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

              {/* Drawing Canvas */}
              <div className="position-relative">
                <canvas
                  ref={canvasRef}
                  className={`w-100 border-2 border-dashed border-purple-200 rounded-lg bg-white ${
                    currentTool === "draw" ? "cursor-crosshair" : "cursor-default"
                  }`}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                />

                {/* Stickers */}
                {stickers.map((sticker) => (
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

                      setStickers((prev) => prev.map((s) => (s.id === sticker.id ? { ...s, x: newX, y: newY } : s)))
                    }}
                  >
                    {sticker.emoji}
                  </div>
                ))}
              </div>

              {/* Drawing Tools */}
              {currentTool === "draw" && (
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
                </div>
              )}

              {/* Sticker Palette */}
              {currentTool === "sticker" && (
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
              )}
            </div>

            {/* Mood Selection */}
            <div className="mb-4">
              <label className="form-label small fw-medium text-secondary">How are you feeling?</label>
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

            {/* AI Feedback Option */}
            <div className="d-flex align-items-center gap-3 p-3 bg-light rounded-3 mb-4">
              <input
                type="checkbox"
                id="wantsFeedback"
                checked={wantsFeedback}
                onChange={(e) => setWantsFeedback(e.target.checked)}
                className="form-check-input"
                style={{ width: "1.25rem", height: "1.25rem" }}
              />
              <label
                htmlFor="wantsFeedback"
                className="form-check-label small fw-medium text-purple-800 d-flex align-items-center gap-2"
              >
                <MessageCircle size={16} />I want AI feedback and tips for this entry
              </label>
            </div>

            {/* Bottom Toolbar */}
            <div className="d-flex align-items-center justify-content-center gap-3 p-3 bg-light rounded-3">
              <button
                className={`btn btn-sm ${currentTool === "text" ? "btn-primary bg-purple-500 text-white border-0" : "btn-light"}`}
                onClick={() => setCurrentTool("text")}
              >
                <Type size={16} />
              </button>

              <button
                className={`btn btn-sm ${currentTool === "draw" ? "btn-primary bg-purple-500 text-white border-0" : "btn-light"}`}
                onClick={() => setCurrentTool("draw")}
              >
                <Edit3 size={16} />
              </button>

              <button
                className={`btn btn-sm ${currentTool === "sticker" ? "btn-primary bg-purple-500 text-white border-0" : "btn-light"}`}
                onClick={() => setCurrentTool("sticker")}
              >
                <Sticker size={16} />
              </button>

              <button className="btn btn-light btn-sm hover-bg-pink-50" onClick={() => fileInputRef.current?.click()}>
                <ImageIcon size={16} />
              </button>

              <button className="btn btn-light btn-sm">
                <List size={16} />
              </button>

              <button className="btn btn-light btn-sm">
                <Tag size={16} />
              </button>

              <button className="btn btn-light btn-sm">
                <Mic size={16} />
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
