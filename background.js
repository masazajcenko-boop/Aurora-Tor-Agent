"use strict";
const WINDOW_WIDTH = 460;
const WINDOW_HEIGHT = 760;

async function getActiveWebTab() {
  const [tab] = await browser.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !tab.id || !/^https?:/i.test(tab.url || "")) return null;
  return tab;
}

async function openAgentWindow() {
  try {
    const tab = await getActiveWebTab();
    const query = tab ? "?targetTabId=" + encodeURIComponent(String(tab.id)) : "";
    await browser.windows.create({
      url: browser.runtime.getURL("panel/agent.html" + query),
      type: "popup",
      width: WINDOW_WIDTH,
      height: WINDOW_HEIGHT,
      focused: true
    });
  } catch (error) {
    console.error("Aurora Agent: cannot open window", error);
  }
}

browser.action.onClicked.addListener(() => { void openAgentWindow(); });
browser.commands.onCommand.addListener((command) => {
  if (command === "open-agent-window") void openAgentWindow();
});
browser.runtime.onInstalled.addListener(() => console.info("Aurora Tor Agent installed."));
