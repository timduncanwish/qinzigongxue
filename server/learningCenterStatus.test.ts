import { describe, expect, it } from "vitest";
import { resolveLearningCenterViewState } from "../client/src/pages/learningCenterStatus";

describe("resolveLearningCenterViewState", () => {
  it("在数据加载期间显示加载状态", () => {
    expect(resolveLearningCenterViewState({ isLoading: true, isError: false, hasData: false })).toBe("loading");
  });

  it("在请求失败或无数据时显示可重试的异常状态", () => {
    expect(resolveLearningCenterViewState({ isLoading: false, isError: true, hasData: false })).toBe("error");
    expect(resolveLearningCenterViewState({ isLoading: false, isError: false, hasData: false })).toBe("error");
  });

  it("在汇总数据可用时显示学习中心内容", () => {
    expect(resolveLearningCenterViewState({ isLoading: false, isError: false, hasData: true })).toBe("ready");
  });
});
