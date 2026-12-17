import express from "express";
import {
  addQuizResult,
  changePassword,
  deleteAccount,
  resetProgress,
  updateBookmarks,
  updateProfile,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);
router.put("/bookmarks", updateBookmarks);
router.post("/quiz-results", addQuizResult);
router.put("/profile", updateProfile);
router.put("/password", changePassword);
router.delete("/progress", resetProgress);
router.delete("/", deleteAccount);

export default router;
