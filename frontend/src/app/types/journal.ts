export interface StickerType {
  id: string
  emoji: string
  x: number
  y: number
}

export interface JournalEntryType {
  _id: string // MongoDB's default ID field
  title: string
  content: string
  mood: string
  moodEmoji: string
  date: string
  time: string
  aiResponse?: string
  images?: string[]
  drawings?: string
  stickers?: StickerType[]
  hasAiFeedback?: boolean
  createdAt: string
}

export interface MoodOption {
  value: string
  emoji: string
  label: string
}

export interface User {
  id: string
  username: string
  // Add any other user properties if available from your backend
}

export interface AuthCredentials {
  username: string
  password: string
}

export interface MoodCountItem {
  mood: string
  emoji: string
  count: number
}
