import { describe, expect, it } from "vitest";
import { analyseGermanText } from "@bridge/core";
import { createAssistantPresentation } from "./assistant-presentation";

describe("assistant presentation contract", () => {
  const originalGerman = "Sie müssen sich innerhalb von 2 Wochen anmelden. Die Gebühr beträgt 12,50 €.";

  it("keeps the original German and exposes the four tab payloads", () => {
    const presentation = createAssistantPresentation(analyseGermanText(originalGerman));

    expect(presentation.originalGerman).toBe(originalGerman);
    expect(presentation.translate.localTermText).toContain("must");
    expect(presentation.explain.summary).toContain("mandatory");
    expect(presentation.action.required[0].evidence).toContain("müssen");
    expect(presentation.action.deadlines[0].evidence).toBe("innerhalb von 2 Wochen");
    expect(presentation.sources.state).toBe("unavailable");
  });

  it("makes provider and missing-source states explicit without inventing results", () => {
    const presentation = createAssistantPresentation(analyseGermanText(originalGerman));

    expect(presentation.translate.localStatus).toMatchObject({ source: "local", state: "available" });
    expect(presentation.translate.providerStatus).toMatchObject({ source: "provider", state: "not-configured" });
    expect(presentation.translate.providerText).toBeUndefined();
    expect(presentation.sources.detail).toContain("No source was attached");
  });

  it("passes injected provider results and error states through the web boundary", () => {
    const presentation = createAssistantPresentation(analyseGermanText(originalGerman), {
      providerTranslationStatus: { kind: "translation", source: "provider", state: "error", label: "Remote translation provider", detail: "Provider request failed.", errorMessage: "Timeout" },
      providerTranslationText: "You must register within 2 weeks.",
      translationError: { message: "The provider response could not be verified.", retryable: true },
      sourceState: "error",
      sourceDetail: "The source service did not respond.",
      sourceError: { message: "Source lookup failed.", retryable: true }
    });

    expect(presentation.translate.providerText).toBe("You must register within 2 weeks.");
    expect(presentation.translate.providerStatus.state).toBe("error");
    expect(presentation.translate.error?.retryable).toBe(true);
    expect(presentation.sources.state).toBe("error");
    expect(presentation.sources.error?.message).toBe("Source lookup failed.");
  });
});

