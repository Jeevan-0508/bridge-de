import { describe, expect, it } from "vitest";
import { getAssistantCapabilityStatus, getWebAssistantCapabilityStatuses, getWebCapabilityStatus, webCapabilityBoundary } from "./capabilities";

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

  it("exposes the assistant boundary without claiming capture works", () => {
    expect(getWebAssistantCapabilityStatuses().map((status) => status.kind)).toEqual(["capture", "ocr", "translation"]);
    expect(getAssistantCapabilityStatus("capture")).toMatchObject({ state: "unavailable", label: "Screen capture" });
    expect(getAssistantCapabilityStatus("capture").detail).toContain("Nothing is monitored in the background");
  });

  it("labels translation as local terms rather than full translation", () => {
    expect(getAssistantCapabilityStatus("translation")).toMatchObject({ state: "available", label: "Translation (local terms)" });
    expect(getAssistantCapabilityStatus("translation").detail).toContain("not a full provider translation");
  });
});
