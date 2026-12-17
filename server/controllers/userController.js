import bcrypt from "bcryptjs";
import Note from "../models/Note.js";
import User from "../models/User.js";
import { PASSWORD_RULE_MESSAGE, isStrongPassword } from "../utils/password.js";
import { getSafeUser } from "./authController.js";

const MAX_BOOKMARKS = 1000;
const MAX_QUIZ_RESULTS = 500;

export async function updateBookmarks(req, res) {
  const { bookmarks } = req.body;

  const isValid =
    Array.isArray(bookmarks) &&
    bookmarks.length <= MAX_BOOKMARKS &&
    bookmarks.every(
      (id) => typeof id === "number" || (typeof id === "string" && id.length <= 100)
    );

  if (!isValid) {
    return res.status(400).json({ message: "Bookmarks must be a list of question ids." });
  }

  try {
    req.user.bookmarks = [...new Set(bookmarks)];
    await req.user.save();

    return res.json({ user: getSafeUser(req.user) });
  } catch (error) {
    console.error("Saving bookmarks failed:", error.message);
    return res.status(500).json({ message: "Unable to save bookmarks." });
  }
}

export async function addQuizResult(req, res) {
  const subject = String(req.body.subject || "").trim();
  const correctAnswers = Number(req.body.correctAnswers);
  const totalQuestions = Number(req.body.totalQuestions);

  const isValid =
    subject &&
    subject.length <= 50 &&
    Number.isInteger(totalQuestions) &&
    totalQuestions > 0 &&
    totalQuestions <= 100 &&
    Number.isInteger(correctAnswers) &&
    correctAnswers >= 0 &&
    correctAnswers <= totalQuestions;

  if (!isValid) {
    return res.status(400).json({ message: "Invalid quiz result." });
  }

  try {
    req.user.quizResults.push({ subject, correctAnswers, totalQuestions });

    if (req.user.quizResults.length > MAX_QUIZ_RESULTS) {
      req.user.quizResults.splice(0, req.user.quizResults.length - MAX_QUIZ_RESULTS);
    }

    await req.user.save();

    return res.status(201).json({ user: getSafeUser(req.user) });
  } catch (error) {
    console.error("Saving quiz result failed:", error.message);
    return res.status(500).json({ message: "Unable to save quiz result." });
  }
}

export async function updateProfile(req, res) {
  const fullName = String(req.body.fullName || "").trim();
  const dailyGoal = Number(req.body.dailyGoal);

  if (!fullName || fullName.length > 80) {
    return res.status(400).json({ message: "Name is required and must be 80 characters or less." });
  }

  if (!Number.isInteger(dailyGoal) || dailyGoal < 1 || dailyGoal > 10) {
    return res.status(400).json({ message: "Daily goal must be between 1 and 10 quizzes." });
  }

  try {
    req.user.fullName = fullName;
    req.user.dailyGoal = dailyGoal;
    await req.user.save();

    return res.json({ user: getSafeUser(req.user) });
  } catch (error) {
    console.error("Updating profile failed:", error.message);
    return res.status(500).json({ message: "Unable to update profile." });
  }
}

async function checkCurrentPassword(req, password) {
  const user = await User.findById(req.user._id).select("+password");
  return user && bcrypt.compare(String(password || ""), user.password);
}

export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body;
  const nextPassword = String(newPassword || "");

  if (!isStrongPassword(nextPassword)) {
    return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
  }

  try {
    if (!(await checkCurrentPassword(req, currentPassword))) {
      return res.status(400).json({ message: "Current password is incorrect." });
    }

    const hashedPassword = await bcrypt.hash(nextPassword, 12);
    await User.updateOne({ _id: req.user._id }, { $set: { password: hashedPassword } });

    return res.json({ message: "Password updated successfully." });
  } catch (error) {
    console.error("Changing password failed:", error.message);
    return res.status(500).json({ message: "Unable to change password." });
  }
}

export async function resetProgress(req, res) {
  try {
    req.user.quizResults = [];
    await req.user.save();

    return res.json({ user: getSafeUser(req.user) });
  } catch (error) {
    console.error("Resetting progress failed:", error.message);
    return res.status(500).json({ message: "Unable to reset progress." });
  }
}

export async function deleteAccount(req, res) {
  try {
    if (!(await checkCurrentPassword(req, req.body.password))) {
      return res.status(400).json({ message: "Password is incorrect." });
    }

    await Note.deleteMany({ user: req.user._id });
    await User.deleteOne({ _id: req.user._id });

    return res.json({ success: true });
  } catch (error) {
    console.error("Deleting account failed:", error.message);
    return res.status(500).json({ message: "Unable to delete account." });
  }
}
