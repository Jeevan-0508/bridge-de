import { createLocalGlossaryTranslationCapability, getCapabilityStatus, type CapabilityBoundary, type CapabilityKind, type CapabilityStatus } from "@bridge/core";

/** The web PWA is intentionally provider-free: local glossary only, no OCR provider. */
export const webCapabilityBoundary: CapabilityBoundary = {
  translation: createLocalGlossaryTranslationCapability(),
  ocr: null
};

export type WebAssistantCapabilityKind = "capture" | CapabilityKind;
export type WebAssistantCapabilityStatus = Omit<CapabilityStatus, "kind" | "state"> & { kind: WebAssistantCapabilityKind; state: CapabilityStatus["state"] | "unavailable" };

const captureStatus: WebAssistantCapabilityStatus = {
  kind: "capture",
  source: "local",
  state: "unavailable",
  label: "Screen capture",
  detail: "Unavailable in this PWA release. Nothing is monitored in the background."
};

export const webAssistantCapabilityKinds: readonly WebAssistantCapabilityKind[] = ["capture", "ocr", "translation"];

export function getWebCapabilityStatus(kind: CapabilityKind): CapabilityStatus {
  return getCapabilityStatus(webCapabilityBoundary, kind);
}

export function getAssistantCapabilityStatus(kind: WebAssistantCapabilityKind): WebAssistantCapabilityStatus {
  if (kind === "capture") return captureStatus;
  const status = getWebCapabilityStatus(kind);
  return kind === "translation" ? { ...status, label: "Translation (local terms)" } : status;
}

export function getWebAssistantCapabilityStatuses(): WebAssistantCapabilityStatus[] {
  return webAssistantCapabilityKinds.map(getAssistantCapabilityStatus);
}
