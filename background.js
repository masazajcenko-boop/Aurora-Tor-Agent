"use strict";
// Firefox/Tor Browser MV3 background script.
// Chrome sidePanel and chrome.debugger are deliberately not requested.
async function openAgent() {
  try {
    const tabs = await browser.tabs.query({ active: true, lastFocusedWindow: true });
    const tab = tabs.find((item) => /^https?:/i.test(item.url || ""));
    if (!tab?.id) return;
    await browser.windows.create({
      url: browser.runtime.getURL("panel/sidepanel.html?targetTabId=" + encodeURIComponent(tab.id)),
      type: "popup", width: 480, height: 820
    });
  } catch (error) { console.error("Aurora Agent: cannot open window", error); }
}
browser.action.onClicked.addListener(openAgent);
browser.commands.onCommand.addListener((command) => {
  if (command === "open-agent-window") void openAgent();
});
