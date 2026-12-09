const text = document.getElementById("text");
chrome.runtime.sendMessage({ type: "BRIDGE_GET_ACTIVE_SELECTION" }, (response) => { if (!chrome.runtime.lastError && response?.text) text.value = response.text; });
const gloss = { Anmeldung: "residence registration", Bescheid: "official notice", Frist: "deadline", muss: "must", müssen: "must", kann: "can / may", können: "can / may", Warmmiete: "rent including common costs" };
document.getElementById("explain").addEventListener("click", () => {
  const original = text.value.trim();
  let explanation = original;
  for (const [de, en] of Object.entries(gloss)) explanation = explanation.replace(new RegExp(`\\b${de}\\b`, "gi"), en);
  document.getElementById("result").textContent = original ? `Offline terminology gloss: ${explanation}` : "Select or paste German text first.";
});
document.getElementById("copy").addEventListener("click", async () => {
  await navigator.clipboard.writeText(text.value);
  document.getElementById("copy").textContent = "Copied";
});
