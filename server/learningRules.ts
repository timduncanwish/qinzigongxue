export function calculateTopicProgress(totalLessons: number, completedLessons: number) {
  const total = Math.max(0, totalLessons);
  const completed = Math.min(total, Math.max(0, completedLessons));
  return {
    total,
    completed,
    percentage: total === 0 ? 0 : Math.round((completed / total) * 100),
    isComplete: total > 0 && completed === total,
  };
}

export function learningCompletionLabel(isCompleted: boolean) {
  return isCompleted ? "已学完" : "标记学完";
}
