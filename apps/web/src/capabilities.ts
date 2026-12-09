import { createLocalGlossaryTranslationCapability, getCapabilityStatus, type CapabilityBoundary, type CapabilityKind, type CapabilityStatus } from "@bridge/core";

/** The web PWA is intentionally provider-free: local glossary only, no OCR provider. */
export const webCapabilityBoundary: CapabilityBoundary = {
  translation: createLocalGlossaryTranslationCapability(),
  ocr: null
};

export function getWebCapabilityStatus(kind: CapabilityKind): CapabilityStatus {
  return getCapabilityStatus(webCapabilityBoundary, kind);
}
