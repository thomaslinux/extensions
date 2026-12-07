chrome.runtime.onInstalled.addListener(() => {
  const contexts = ["all", "action"];

  chrome.contextMenus.create({
    id: "toggleElement",
    title: "Blur / Unblur",
    contexts,
  });
  chrome.contextMenus.create({
    id: "copy_element",
    title: "Copy Text",
    contexts,
  });
  chrome.contextMenus.create({
    id: "unblurAll",
    title: "Unblur All",
    contexts,
  });
  chrome.contextMenus.create({
    id: "toggleGlobal",
    type: "checkbox",
    checked: true,
    title: "Global Blur",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_blur",
    type: "checkbox",
    title: "Blur Mode (Left Click)",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_copy",
    type: "checkbox",
    title: "Copy Mode (Left Click)",
    contexts,
  });

  // Submenu for text case transformations (stays under the 6-item top-level cap)
  chrome.contextMenus.create({ id: "case_menu", title: "Text Case", contexts });
  chrome.contextMenus.create({
    id: "case_upper",
    parentId: "case_menu",
    title: "UPPERCASE",
    contexts,
  });
  chrome.contextMenus.create({
    id: "case_lower",
    parentId: "case_menu",
    title: "lowercase",
    contexts,
  });
  chrome.contextMenus.create({
    id: "case_cap",
    parentId: "case_menu",
    title: "Capitalize first",
    contexts,
  });
});

function setMode(mode) {
  chrome.storage.local.set({ mode });
  chrome.contextMenus.update("mode_blur", { checked: mode === "blur" });
  chrome.contextMenus.update("mode_copy", { checked: mode === "copy" });
}

function sendToTab(action, extra = {}) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id)
      chrome.tabs.sendMessage(
        tabs[0].id,
        { action, ...extra },
        () => chrome.runtime.lastError,
      );
  });
}

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId === "mode_blur")
    return setMode(info.checked ? "blur" : "none");
  if (info.menuItemId === "mode_copy")
    return setMode(info.checked ? "copy" : "none");
  if (info.menuItemId === "toggleGlobal")
    return sendToTab("toggleGlobal", { checked: info.checked });
  sendToTab(info.menuItemId);
});

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "unblur-all") return sendToTab("unblurAll");
  chrome.storage.local.get(["mode"], ({ mode }) => {
    if (cmd === "toggle-blur-mode") setMode(mode === "blur" ? "none" : "blur");
    if (cmd === "toggle-copy-mode") setMode(mode === "copy" ? "none" : "copy");
  });
});
