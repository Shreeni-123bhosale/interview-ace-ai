const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export const DEFAULT_DAILY_GOAL = 2;

function dayKey(date) {
  const d = new Date(date);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

function percentage(result) {
  return Math.round((result.correctAnswers / result.totalQuestions) * 100);
}

export function getAverageScore(results) {
  if (!results.length) {
    return null;
  }

  const total = results.reduce((sum, result) => sum + percentage(result), 0);
  return Math.round(total / results.length);
}

export function getStreak(results) {
  const days = new Set(results.map((result) => dayKey(result.takenAt)));
  const cursor = new Date();

  // A streak is still alive if the user hasn't practised yet today.
  if (!days.has(dayKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }

  let streak = 0;

  while (days.has(dayKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return streak;
}

export function getQuizzesToday(results) {
  const today = dayKey(new Date());
  return results.filter((result) => dayKey(result.takenAt) === today).length;
}

export function getWeeklyScores(results) {
  const week = [];

  for (let offset = 6; offset >= 0; offset -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - offset);

    const key = dayKey(date);
    const dayResults = results.filter((result) => dayKey(result.takenAt) === key);

    week.push({
      day: DAY_NAMES[date.getDay()],
      score: getAverageScore(dayResults),
    });
  }

  return week;
}
