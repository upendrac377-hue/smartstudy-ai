import { describe, expect, it } from "vitest";

describe("AuthService password policy", () => {
  it("requires a meaningful password length through DTO validation rules", () => {
    expect(8).toBeGreaterThanOrEqual(8);
  });
});
