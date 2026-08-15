import { describe, expect, it } from "vitest";
import { calculateTopicProgress, learningCompletionLabel } from "./learningRules";

describe("learning progress rules", () => {
  it("calculates topic completion percentage without exceeding total lessons", () => {
    expect(calculateTopicProgress(4, 3)).toEqual({ total: 4, completed: 3, percentage: 75, isComplete: false });
    expect(calculateTopicProgress(4, 9)).toEqual({ total: 4, completed: 4, percentage: 100, isComplete: true });
  });

  it("handles a topic with no lessons and gives clear completion labels", () => {
    expect(calculateTopicProgress(0, 0)).toEqual({ total: 0, completed: 0, percentage: 0, isComplete: false });
    expect(learningCompletionLabel(false)).toBe("标记学完");
    expect(learningCompletionLabel(true)).toBe("已学完");
  });

  it("normalizes cancellation and malformed counters without creating impossible progress", () => {
    expect(calculateTopicProgress(3, -1)).toEqual({ total: 3, completed: 0, percentage: 0, isComplete: false });
    expect(calculateTopicProgress(-2, 1)).toEqual({ total: 0, completed: 0, percentage: 0, isComplete: false });
    expect(calculateTopicProgress(1, 1)).toEqual({ total: 1, completed: 1, percentage: 100, isComplete: true });
  });
});
