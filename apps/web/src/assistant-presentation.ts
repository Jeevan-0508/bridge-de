import type { ExplanationResult } from "@bridge/core";
import { getAssistantCapabilityStatus, type WebAssistantCapabilityStatus } from "./capabilities";

export type AssistantTabId = "translate" | "explain" | "action" | "sources";
export type AssistantTabState = "available" | "empty" | "unavailable" | "error";
export type AssistantError = {
  message: string;
  retryable?: boolean;
};

export type AssistantSource = {
  title: string;
  publisher?: string;
  url?: string;
  checkedAt?: string;
  state?: "verified" | "stale" | "unavailable";
};

export type AssistantCapabilityStatus = WebAssistantCapabilityStatus & {
  errorMessage?: string;
};

export type AssistantPresentation = {
  originalGerman: string;
  translate: {
    localTermText: string;
    localStatus: AssistantCapabilityStatus;
    providerText?: string;
    providerStatus: AssistantCapabilityStatus;
    error?: AssistantError;
  };
  explain: {
    state: AssistantTabState;
    summary: string;
    whyItMatters: string;
    warning?: ExplanationResult["warning"];
    uncertainty: string[];
    error?: AssistantError;
  };
  action: {
    state: AssistantTabState;
    required: ExplanationResult["obligations"];
    optional: string[];
    deadlines: ExplanationResult["deadlines"];
    amounts: ExplanationResult["amounts"];
    error?: AssistantError;
  };
  sources: {
    state: AssistantTabState;
    items: AssistantSource[];
    detail: string;
    error?: AssistantError;
  };
};

export type AssistantPresentationBoundary = {
  providerTranslationStatus?: AssistantCapabilityStatus;
  providerTranslationText?: string;
  translationError?: AssistantError;
  sourceItems?: AssistantSource[];
  sourceState?: AssistantTabState;
  sourceDetail?: string;
  sourceError?: AssistantError;
};

const defaultProviderTranslationStatus: AssistantCapabilityStatus = {
  kind: "translation",
  source: "provider",
  state: "not-configured",
  label: "Remote translation provider",
  detail: "No provider is configured. Nothing will be uploaded or translated remotely."
};

export function createAssistantPresentation(
  result: ExplanationResult,
  boundary: AssistantPresentationBoundary = {}
): AssistantPresentation {
  const sourceItems = boundary.sourceItems ?? [];
  const sourceState = boundary.sourceState ?? (sourceItems.length > 0 ? "available" : "unavailable");
  const localStatus = getAssistantCapabilityStatus("translation");
  const providerStatus = boundary.providerTranslationStatus ?? defaultProviderTranslationStatus;

  return {
    originalGerman: result.originalText,
    translate: {
      localTermText: result.literalTranslation,
      localStatus,
      providerText: boundary.providerTranslationText,
      providerStatus,
      error: boundary.translationError
    },
    explain: {
      state: "available",
      summary: result.plainLanguageExplanation,
      whyItMatters: result.whyItMatters,
      warning: result.warning,
      uncertainty: result.uncertainty
    },
    action: {
      state: result.obligations.length || result.optionalActions.length || result.deadlines.length || result.amounts.length ? "available" : "empty",
      required: result.obligations,
      optional: result.optionalActions,
      deadlines: result.deadlines,
      amounts: result.amounts
    },
    sources: {
      state: sourceState,
      items: sourceItems,
      detail: boundary.sourceDetail ?? (sourceItems.length > 0 ? "Sources were supplied by the active integration." : "No source was attached to this pasted text."),
      error: boundary.sourceError
    }
  };
}

