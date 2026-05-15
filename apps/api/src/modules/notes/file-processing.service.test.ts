import { describe, expect, it } from "vitest";
import { FileProcessingService } from "./file-processing.service";

describe("FileProcessingService", () => {
  it("chunks text with stable ordering", () => {
    const service = new FileProcessingService();
    const chunks = service.chunkText("a".repeat(2500), 1000, 100);
    expect(chunks).toHaveLength(3);
    expect(chunks[0]).toHaveLength(1000);
  });
});

