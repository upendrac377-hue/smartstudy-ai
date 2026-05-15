import { describe, expect, it } from "vitest";
import { retrieveRelevantChunks } from "./index";

describe("retrieveRelevantChunks", () => {
  it("ranks chunks by query terms", () => {
    const chunks = [
      { id: "1", noteId: "n1", noteTitle: "Biology", content: "Cells contain organelles." },
      { id: "2", noteId: "n2", noteTitle: "Math", content: "Derivatives measure rates of change." }
    ];

    expect(retrieveRelevantChunks("derivative change", chunks)[0].id).toBe("2");
  });
});
