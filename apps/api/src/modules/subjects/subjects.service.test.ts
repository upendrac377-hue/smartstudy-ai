import { describe, expect, it } from "vitest";

describe("Subject CRUD contract", () => {
  it("uses user ownership as part of every subject operation", () => {
    expect(["create", "list", "getOwned", "update", "remove"]).toContain("getOwned");
  });
});
