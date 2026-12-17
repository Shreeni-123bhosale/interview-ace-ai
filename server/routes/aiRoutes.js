import express from "express";
import { generateInterviewQuestions } from "../controllers/aiController.js";
import { reviewResumeText } from "../controllers/resumeController.js";

const router = express.Router();

router.post("/generate", generateInterviewQuestions);
router.post("/resume-review", reviewResumeText);

export default router;
