import { describe, expect, it } from "vitest";

describe("quiz scoring", () => {
  it("counts correct answers and weak topics deterministically", () => {
    const questions = [
      { correctIndex: 1, topic: "A" },
      { correctIndex: 0, topic: "B" }
    ];
    const answers = [1, 2];
    const score = questions.reduce((sum, q, i) => sum + (answers[i] === q.correctIndex ? 1 : 0), 0);
    const weak = questions.filter((q, i) => answers[i] !== q.correctIndex).map((q) => q.topic);
    expect(score).toBe(1);
    expect(weak).toEqual(["B"]);
  });
});
