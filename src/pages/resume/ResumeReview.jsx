import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Lightbulb,
  Loader2,
  MessageSquareText,
  Sparkles,
} from "lucide-react";
import { apiFetch } from "../../lib/api";

const MIN_LENGTH = 200;
const MAX_LENGTH = 15000;

function scoreColor(score) {
  if (score >= 75) return "border-green-500 text-green-400";
  if (score >= 50) return "border-yellow-500 text-yellow-400";
  return "border-red-500 text-red-400";
}

function ListCard({ title, icon: Icon, iconClass, dotClass, items }) {
  if (!items.length) {
    return null;
  }

  return (
    <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
        <Icon size={20} className={iconClass} />
        {title}
      </h2>

      <ul className="mt-4 space-y-3">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3 text-slate-300 leading-relaxed">
            <span className={`mt-2 h-2 w-2 shrink-0 rounded-full ${dotClass}`} />
            {item}
          </li>
        ))}
      </ul>
    </section>
  );
}

function ResumeReview() {
  const [resumeText, setResumeText] = useState("");
  const [targetRole, setTargetRole] = useState("");
  const [review, setReview] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  const length = resumeText.trim().length;
  const isTooShort = length < MIN_LENGTH;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setReview(null);
    setIsLoading(true);

    try {
      const data = await apiFetch("/api/ai/resume-review", {
        method: "POST",
        body: { resumeText, targetRole },
      });
      setReview(data.review);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <p className="flex items-center gap-2 text-sm font-medium text-cyan-400">
          <FileText size={18} />
          Groq AI
        </p>
        <h1 className="mt-2 text-3xl font-bold text-white">AI Resume Review</h1>
        <p className="mt-3 text-slate-400">
          Paste your resume to get a score, specific improvements and the interview
          questions your resume is likely to trigger.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-800 bg-slate-900 p-6 shadow-xl"
      >
        <label htmlFor="targetRole" className="block">
          <span className="mb-2 block text-sm font-medium text-slate-300">
            Target role <span className="text-slate-500">(optional)</span>
          </span>
          <input
            id="targetRole"
            type="text"
            maxLength={100}
            value={targetRole}
            onChange={(event) => setTargetRole(event.target.value)}
            placeholder="e.g. Frontend Developer (React), Fresher"
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
          />
        </label>

        <label htmlFor="resumeText" className="mt-5 block">
          <span className="mb-2 block text-sm font-medium text-slate-300">
            Resume text
          </span>
          <textarea
            id="resumeText"
            rows={14}
            maxLength={MAX_LENGTH}
            value={resumeText}
            onChange={(event) => setResumeText(event.target.value)}
            placeholder="Open your resume (PDF or Word), select all (Ctrl+A), copy (Ctrl+C) and paste it here."
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400"
          />
        </label>

        <div className="mt-2 flex justify-between text-xs text-slate-500">
          <span>{isTooShort ? `At least ${MIN_LENGTH} characters needed` : "Looks good"}</span>
          <span>
            {length.toLocaleString()} / {MAX_LENGTH.toLocaleString()}
          </span>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center">
          <button
            type="submit"
            disabled={isLoading || isTooShort}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-6 py-3 font-semibold text-white transition hover:bg-cyan-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Sparkles size={18} />}
            Review My Resume
          </button>

          {isLoading && (
            <p className="text-sm text-slate-300">Reading your resume... this takes a few seconds.</p>
          )}
        </div>
      </form>

      {error && (
        <div className="mt-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-red-200">
          {error}
        </div>
      )}

      {review && (
        <div className="mt-8 space-y-6">
          <section className="flex flex-col items-center gap-6 rounded-xl border border-slate-800 bg-slate-900 p-6 sm:flex-row">
            <div
              className={`flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-8 bg-slate-800 ${scoreColor(review.score)}`}
            >
              <span className="text-3xl font-bold">{review.score}</span>
              <span className="text-xs text-slate-400">/ 100</span>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-white">Overall</h2>
              <p className="mt-2 leading-relaxed text-slate-300">{review.summary}</p>
            </div>
          </section>

          <div className="grid gap-6 lg:grid-cols-2">
            <ListCard
              title="Strengths"
              icon={CheckCircle2}
              iconClass="text-green-400"
              dotClass="bg-green-400"
              items={review.strengths}
            />
            <ListCard
              title="Improvements"
              icon={AlertTriangle}
              iconClass="text-yellow-400"
              dotClass="bg-yellow-400"
              items={review.improvements}
            />
          </div>

          {review.missingSkills.length > 0 && (
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <Lightbulb size={20} className="text-cyan-400" />
                Skills to consider adding
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {review.missingSkills.map((skill, index) => (
                  <span
                    key={index}
                    className="rounded-full border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-sm text-cyan-300"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </section>
          )}

          {review.interviewQuestions.length > 0 && (
            <section className="rounded-xl border border-slate-800 bg-slate-900 p-6">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-white">
                <MessageSquareText size={20} className="text-pink-400" />
                Questions you may be asked
              </h2>
              <ol className="mt-4 space-y-4">
                {review.interviewQuestions.map((item, index) => (
                  <li key={index} className="rounded-lg bg-slate-950 p-4">
                    <p className="font-medium text-white">
                      {index + 1}. {item.question}
                    </p>
                    {item.tip && (
                      <p className="mt-2 text-sm leading-relaxed text-slate-400">
                        <span className="font-semibold text-cyan-400">Tip: </span>
                        {item.tip}
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

export default ResumeReview;
