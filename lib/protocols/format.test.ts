import { describe, expect, it } from "vitest";
import { formatPacketTime, formatStepTitle } from "./format";

describe("formatPacketTime", () => {
  it("converts catalog seconds to milliseconds", () => {
    expect(formatPacketTime(0)).toBe("0 ms");
    expect(formatPacketTime(0.012)).toBe("12 ms");
    expect(formatPacketTime(0.2)).toBe("200 ms");
  });
});

describe("formatStepTitle", () => {
  it("title-cases shouty labels", () => {
    expect(formatStepTitle("RÉSOLUTION DNS")).toBe("Résolution dns");
    expect(formatStepTitle("connexion tcp")).toBe("Connexion tcp");
  });

  it("handles empty strings", () => {
    expect(formatStepTitle("")).toBe("");
  });
});
