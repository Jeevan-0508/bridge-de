function selectedText() {
  const selection = window.getSelection?.()?.toString() || "";
  return selection.trim().slice(0, 4000);
}

document.addEventListener("mouseup", () => {
  const text = selectedText();
  if (!text) return;
  chrome.runtime.sendMessage({ type: "BRIDGE_SELECTION_AVAILABLE", text }).catch(() => undefined);
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "BRIDGE_GET_SELECTION") {
    sendResponse({ text: selectedText() });
  }
});
