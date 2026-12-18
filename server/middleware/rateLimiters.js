import { rateLimit } from "express-rate-limit";

const limitMessage = (message) => ({ message });

// Every API request: generous cap that only stops floods.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: limitMessage("Too many requests. Please slow down and try again in a few minutes."),
});

// Login and register: stops password guessing and mass sign-ups.
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  skip: (req) => req.method === "GET",
  message: limitMessage("Too many login attempts. Please wait 15 minutes and try again."),
});

// AI calls cost Groq quota, so cap them per account (runs after `protect`).
export const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (req) => `user:${req.user._id}`,
  message: limitMessage("You've reached the AI limit for this hour. Please try again later."),
});
