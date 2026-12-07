chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "toggleElement",
    title: "Blur / Unblur",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "copy_element",
    title: "Copy Text",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "toggleGlobal",
    title: "Toggle Global Blur",
    contexts: ["all"],
  });
});

function sendToActiveTab(action) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id)
      chrome.tabs.sendMessage(
        tabs[0].id,
        { action },
        () => chrome.runtime.lastError,
      );
  });
}

chrome.contextMenus.onClicked.addListener((info) =>
  sendToActiveTab(info.menuItemId),
);

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "unblur-all") return sendToActiveTab("unblurAll");

  chrome.storage.local.get(["mode"], ({ mode }) => {
    if (cmd === "toggle-blur-mode")
      chrome.storage.local.set({ mode: mode === "blur" ? "none" : "blur" });
    if (cmd === "toggle-copy-mode")
      chrome.storage.local.set({ mode: mode === "copy" ? "none" : "copy" });
  });
});
