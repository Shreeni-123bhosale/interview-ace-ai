import useAuth from "../../../hooks/useAuth";
import { DEFAULT_DAILY_GOAL, getQuizzesToday } from "../utils/progress";

function DailyGoal() {
  const { user } = useAuth();
  const goal = user.dailyGoal || DEFAULT_DAILY_GOAL;
  const done = Math.min(getQuizzesToday(user.quizResults || []), goal);
  const percent = Math.round((done / goal) * 100);

  return (
    <div className="rounded-xl bg-slate-900 p-6 border border-slate-800">
      <h2 className="text-lg font-semibold text-white mb-2">Daily Goal</h2>
      <p className="text-slate-400 mb-5">Complete {goal} {goal === 1 ? "quiz" : "quizzes"} today.</p>

      <div className="mb-3 flex items-center justify-between text-sm">
        <span className="text-slate-300">Progress</span>
        <span className="font-semibold text-cyan-400">
          {done} / {goal}
        </span>
      </div>

      <div className="h-3 overflow-hidden rounded-full bg-slate-800">
        <div className="h-full rounded-full bg-cyan-400" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

export default DailyGoal;
