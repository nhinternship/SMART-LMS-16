
import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true }, // Preserving numeric IDs from frontend
  name: String,
  displayName: String,
  username: String,
  password: String,
  role: String,
  enrolledCourseIds: [Number],
  profilePicture: String,
  coverPhoto: String,
  bio: String,
  contactEmail: String,
  socialLinks: {
    twitter: String,
    linkedin: String,
    github: String,
    website: String
  },
  preferences: {
    learningLevel: String,
    learningStyle: String,
    tonePreference: String,
    pacePreference: String
  }
});

const LessonSchema = new mongoose.Schema({
  id: Number,
  title: String,
  content: String,
  type: String
});

const ReviewSchema = new mongoose.Schema({
  studentId: Number,
  rating: Number,
  comment: String,
  createdAt: String
});

const CourseSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  title: String,
  description: String,
  instructorIds: [Number],
  imageUrl: String,
  lessons: [LessonSchema],
  reviews: [ReviewSchema]
});

const ProgressSchema = new mongoose.Schema({
  userId: Number,
  courseId: Number,
  completedLessons: [Number],
  quizScores: { type: Map, of: Number }, // Map of lessonId -> Score
  timeSpent: { type: Map, of: Number }, // Map of lessonId -> Seconds
  bookmarkedLessonIds: [Number]
});

const ChatMessageSchema = new mongoose.Schema({
  id: String,
  senderId: Number,
  senderName: String,
  content: String,
  timestamp: String,
  role: String
});

const ChatSessionSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  courseId: Number,
  studentId: Number,
  messages: [ChatMessageSchema],
  lastMessageAt: String
});

const WeeklyLogSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  courseId: { type: Number, required: true },
  weekNumber: { type: Number, required: true },
  hoursLogged: { type: Number, required: true },
  modulesCoveredThisWeek: [Number],
  challenges: String,
  submittedAt: String
});

const FeedbackSchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  studentName: String,
  courseName: String,
  center: String,
  weekNumber: Number,
  hoursSpent: Number,
  highlights: String,
  challenges: String,
  improvements: String,
  submittedAt: { type: String, default: () => new Date().toISOString() }
});

const ClassSessionSchema = new mongoose.Schema({
  id: { type: Number, required: true, unique: true },
  className: { type: String, required: true },
  startDate: { type: String, required: true },
  courseId: { type: Number, required: true },
  courseName: { type: String, required: true },
  classRoom: { type: String, required: true },
  center: { type: String, required: true },
  instructorId: { type: Number, required: true },
  instructorName: { type: String, required: true },
  weekType: { type: String, enum: ['Weekday', 'Weekend'], required: true },
  duration: { type: String, required: true },
  timeOfDay: { type: String, enum: ['Morning', 'Afternoon'], required: true },
  registeredStudentIds: { type: [Number], default: [] }
});

const CenterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  city: String,
  code: String,
  active: { type: Boolean, default: true }
});

export const User = mongoose.model('User', UserSchema);
export const Course = mongoose.model('Course', CourseSchema);
export const Progress = mongoose.model('Progress', ProgressSchema);
export const ChatSession = mongoose.model('ChatSession', ChatSessionSchema);
export const WeeklyLog = mongoose.model('WeeklyLog', WeeklyLogSchema);
export const Feedback = mongoose.model('Feedback', FeedbackSchema);
export const ClassSession = mongoose.model('ClassSession', ClassSessionSchema);
export const Center = mongoose.model('Center', CenterSchema);