chrome.runtime.onInstalled.addListener(() => {
  const setPanelBehavior = chrome.sidePanel?.setPanelBehavior;
  if (setPanelBehavior) setPanelBehavior.call(chrome.sidePanel, { openPanelOnActionClick: true }).catch(() => undefined);
});

chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id) return;
  try {
    const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => window.getSelection?.()?.toString().trim().slice(0, 4000) || "" });
    chrome.runtime.sendMessage({ type: "BRIDGE_SELECTION", text: result || "" }).catch(() => undefined);
  } catch { /* protected pages can reject injection; the side panel remains usable */ }
});

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type === "BRIDGE_GET_ACTIVE_SELECTION") {
    chrome.tabs.query({ active: true, lastFocusedWindow: true }).then(async ([tab]) => {
      if (!tab?.id) return sendResponse({ ok: true, text: "" });
      try {
        const [{ result }] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: () => window.getSelection?.()?.toString().trim().slice(0, 4000) || "" });
        sendResponse({ ok: true, text: result || "" });
      } catch { sendResponse({ ok: false, text: "" }); }
    });
    return true;
  }
  if (message?.type !== "BRIDGE_EXPLAIN_SELECTION") return;
  const text = typeof message.text === "string" ? message.text.slice(0, 4000) : "";
  sendResponse({
    ok: true,
    mode: "offline-rules",
    text,
    note: "Webpage text is treated as untrusted content. BRIDGE DE does not submit forms or read password fields."
  });
  return true;
});
