import { initializeSeedData, migrateFromV1 } from "../storage/migration";

chrome.runtime.onInstalled.addListener(async () => {
  await migrateFromV1();
  await initializeSeedData();
});

chrome.action.onClicked.addListener((_tab) => {
  chrome.sidePanel.open({ windowId: _tab.windowId });
});
