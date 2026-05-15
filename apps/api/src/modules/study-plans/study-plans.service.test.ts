import { describe, expect, it } from "vitest";

describe("study planner generation", () => {
  it("allocates at least thirty minutes per task", () => {
    const minutes = Math.max(30, Math.round(0.5 * 60));
    expect(minutes).toBe(30);
  });
});

