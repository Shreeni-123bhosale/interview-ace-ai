import mongoose from "mongoose";

const quizResultSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true },
    correctAnswers: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    takenAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema({
  fullName: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
    select: false,
  },
  bookmarks: {
    type: [mongoose.Schema.Types.Mixed],
    default: [],
  },
  quizResults: {
    type: [quizResultSchema],
    default: [],
  },
  dailyGoal: {
    type: Number,
    default: 2,
    min: 1,
    max: 10,
  },
  // Registration counts as the first login, so 1 means a brand-new user.
  loginCount: {
    type: Number,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const User = mongoose.model("User", userSchema);

export default User;
