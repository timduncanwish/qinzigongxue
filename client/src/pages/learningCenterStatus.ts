export type LearningCenterViewState = "loading" | "error" | "ready";

export function resolveLearningCenterViewState(input: {
  isLoading: boolean;
  isError: boolean;
  hasData: boolean;
}): LearningCenterViewState {
  if (input.isLoading) return "loading";
  if (input.isError || !input.hasData) return "error";
  return "ready";
}
