import mongoose from 'mongoose';

const JournalEntrySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true,
    trim: true
  },
  content: {
    type: String,
    required: true
  },
  mood: {
    type: String,
    enum: ['happy', 'netural', 'sad', 'angry', 'anxious', 'excited','lovely'],
    required: true
  },
  moodEmoji: {
    type: String,
    required: true
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  aiResponse: String,
  hasAiFeedback: {
    type: Boolean,
    default: false
  },
  images: [String],
  drawings: String,
  stickers: [{
    id: String,
    emoji: String,
    x: Number,
    y: Number
  }]
}, {
  timestamps: true
});

const JournalEntry = mongoose.model('JournalEntry', JournalEntrySchema);
export default JournalEntry;