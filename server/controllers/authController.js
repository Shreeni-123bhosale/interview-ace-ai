import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { PASSWORD_RULE_MESSAGE, isStrongPassword } from "../utils/password.js";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function getSafeUser(user) {
  return {
    id: user._id,
    fullName: user.fullName,
    email: user.email,
    bookmarks: user.bookmarks,
    quizResults: user.quizResults,
    loginCount: user.loginCount,
    dailyGoal: user.dailyGoal,
    createdAt: user.createdAt,
  };
}

function createToken(userId) {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is not configured in server/.env");
  }

  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
}

export async function register(req, res) {
  try {
    const fullName = String(req.body.fullName || "").trim();
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: "All fields are required." });
    }

    if (!emailRegex.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address." });
    }

    if (!isStrongPassword(password)) {
      return res.status(400).json({ message: PASSWORD_RULE_MESSAGE });
    }

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName,
      email,
      password: hashedPassword,
      loginCount: 1,
    });

    return res.status(201).json({
      message: "Account created successfully",
      token: createToken(user._id),
      user: getSafeUser(user),
    });
  } catch (error) {
    console.error("Registration failed:", error.message);

    return res.status(500).json({
      message: "Unable to create account right now. Please try again.",
    });
  }
}

export async function login(req, res) {
  try {
    const email = String(req.body.email || "").trim().toLowerCase();
    const password = String(req.body.password || "");

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email }).select("+password");

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    user.loginCount = (user.loginCount || 1) + 1;
    await User.updateOne({ _id: user._id }, { $set: { loginCount: user.loginCount } });

    return res.json({
      message: "Login successful",
      token: createToken(user._id),
      user: getSafeUser(user),
    });
  } catch (error) {
    console.error("Login failed:", error.message);

    return res.status(500).json({
      message: "Unable to log in right now. Please try again.",
    });
  }
}

export function getMe(req, res) {
  return res.json({ user: getSafeUser(req.user) });
}
