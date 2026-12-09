import { describe, expect, it } from "vitest";
import { getWebCapabilityStatus, webCapabilityBoundary } from "./capabilities";

describe("web capability boundary", () => {
  it("exposes local glossary translation without a provider", () => {
    expect(webCapabilityBoundary.translation?.status.source).toBe("local");
    expect(getWebCapabilityStatus("translation").state).toBe("available");
  });

  it("keeps image OCR visibly unconfigured", () => {
    const status = getWebCapabilityStatus("ocr");
    expect(webCapabilityBoundary.ocr).toBeNull();
    expect(status.state).toBe("not-configured");
    expect(status.detail).toContain("No provider is configured");
  });
});
