import { describe, expect, it } from "vitest";
import { analyseGermanText, createLocalGlossaryTranslationCapability, getUnconfiguredCapabilityStatus, isStale } from "./index";

describe("offline German analysis", () => {
  it("preserves source text, amounts, deadlines, and modality", () => {
    const text = "Sie müssen sich innerhalb von 2 Wochen anmelden. Die Gebühr beträgt 12,50 €. Sie können online starten.";
    const result = analyseGermanText(text);
    expect(result.originalText).toBe(text);
    expect(result.obligations[0]?.required).toBe(true);
    expect(result.deadlines[0]?.text).toContain("2 Wochen");
    expect(result.amounts[0]?.value).toContain("12,50");
    expect(result.optionalActions[0]).toContain("können");
  });

  it("marks high-consequence language with a caution", () => {
    expect(analyseGermanText("Ihr Bescheid zur Aufenthaltserlaubnis").warning).toBe("immigration");
  });

  it("does not turn negated requirements into mandatory actions", () => {
    const result = analyseGermanText("Die Anmeldung ist nicht erforderlich. Sie müssen nicht kommen. Sie dürfen nicht parken. Die Gebühr beträgt 12 €.");
    expect(result.obligations.some((item) => !item.prohibited)).toBe(false);
    expect(result.obligations.some((item) => item.prohibited)).toBe(true);
    expect(result.amounts[0]?.value).toContain("12 €");
  });

  it("surfaces soll as an uncertainty signal", () => {
    expect(analyseGermanText("Sie sollen die Unterlagen mitbringen.").uncertainty.join(" ")).toContain("soll");
  });
});

describe("knowledge freshness", () => {
  it("flags entries older than their freshness window", () => {
    expect(isStale({ verifiedAt: "2026-01-01", freshnessDays: 30 }, new Date("2026-02-15"))).toBe(true);
    expect(isStale({ verifiedAt: "2026-12-01", freshnessDays: 30 }, new Date("2026-12-09"))).toBe(false);
  });
});

describe("capability boundaries", () => {
  it("keeps local glossary translation explicit and provider-free", async () => {
    const capability = createLocalGlossaryTranslationCapability();
    const result = await capability.translate({ text: "Die Frist ist kurz.", sourceLanguage: "de", targetLanguage: "en" });
    expect(capability.status.source).toBe("local");
    expect(result.ok && result.value.translatedText).toContain("deadline");
  });

  it("reports OCR as unconfigured until a provider is wired", () => {
    expect(getUnconfiguredCapabilityStatus("ocr")).toMatchObject({ state: "not-configured", source: "provider" });
  });
});
