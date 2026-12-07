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
    type: "checkbox",
    title: "Toggle Global Blur",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "unblurAll",
    title: "Unblur All",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "sep",
    type: "separator",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "mode_blur",
    type: "checkbox",
    title: "Blur Mode (Left Click)",
    contexts: ["all"],
  });
  chrome.contextMenus.create({
    id: "mode_copy",
    type: "checkbox",
    title: "Copy Mode (Left Click)",
    contexts: ["all"],
  });
});

function setMode(mode) {
  chrome.storage.local.set({ mode });
  chrome.contextMenus.update("mode_blur", { checked: mode === "blur" });
  chrome.contextMenus.update("mode_copy", { checked: mode === "copy" });
}

function sendToTab(action) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id)
      chrome.tabs.sendMessage(
        tabs[0].id,
        { action },
        () => chrome.runtime.lastError,
      );
  });
}

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "mode_blur")
    return setMode(info.checked ? "blur" : "none");
  if (info.menuItemId === "mode_copy")
    return setMode(info.checked ? "copy" : "none");
  sendToTab(info.menuItemId);
});

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "unblur-all") return sendToTab("unblurAll");
  chrome.storage.local.get(["mode"], ({ mode }) => {
    if (cmd === "toggle-blur-mode") setMode(mode === "blur" ? "none" : "blur");
    if (cmd === "toggle-copy-mode") setMode(mode === "copy" ? "none" : "copy");
  });
});
