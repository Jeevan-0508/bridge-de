export type ProviderTranslation = {
  text: string;
  provider: "local-argos";
};

export async function translateGermanToEnglish(text: string): Promise<ProviderTranslation> {
  if (window.location.hostname !== "tauri.localhost") {
    throw new Error("No translation provider is configured for this web release.");
  }

  const { invoke } = await import("@tauri-apps/api/core");
  const translated = await invoke<string>("translate_text", {
    request: {
      text,
      sourceLanguage: "de",
      targetLanguage: "en"
    }
  });
  return { text: translated, provider: "local-argos" };
}
