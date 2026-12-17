import { reviewResume } from "../services/groqService.js";

const MIN_RESUME_LENGTH = 200;
const MAX_RESUME_LENGTH = 15000;
const MAX_ROLE_LENGTH = 100;

function toStringList(value, maxItems) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((item) => String(item || "").trim())
    .filter(Boolean)
    .slice(0, maxItems);
}

function normalizeReview(review) {
  const score = Math.round(Number(review?.score));
  const summary = String(review?.summary || "").trim();

  if (!Number.isFinite(score) || score < 0 || score > 100 || !summary) {
    throw new Error("AI response did not match the expected review format.");
  }

  const interviewQuestions = Array.isArray(review.interviewQuestions)
    ? review.interviewQuestions
        .map((item) => ({
          question: String(item?.question || "").trim(),
          tip: String(item?.tip || "").trim(),
        }))
        .filter((item) => item.question)
        .slice(0, 5)
    : [];

  return {
    score,
    summary,
    strengths: toStringList(review.strengths, 5),
    improvements: toStringList(review.improvements, 6),
    missingSkills: toStringList(review.missingSkills, 6),
    interviewQuestions,
  };
}

export async function reviewResumeText(req, res) {
  const resumeText = String(req.body.resumeText || "").trim();
  const targetRole = String(req.body.targetRole || "").trim();

  if (resumeText.length < MIN_RESUME_LENGTH) {
    return res.status(400).json({
      message: `Please paste your full resume (at least ${MIN_RESUME_LENGTH} characters).`,
    });
  }

  if (resumeText.length > MAX_RESUME_LENGTH) {
    return res.status(400).json({
      message: `Resume is too long. Please keep it under ${MAX_RESUME_LENGTH} characters.`,
    });
  }

  if (targetRole.length > MAX_ROLE_LENGTH) {
    return res.status(400).json({ message: "Target role is too long." });
  }

  try {
    const aiResponse = await reviewResume({ resumeText, targetRole });

    return res.json({
      success: true,
      review: normalizeReview(aiResponse),
    });
  } catch (error) {
    console.error("Resume review failed:", error.message);

    return res.status(500).json({
      message: "Unable to review your resume right now. Please try again.",
    });
  }
}
