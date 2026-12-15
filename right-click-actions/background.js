chrome.runtime.onInstalled.addListener(() => {
  const contexts = ["all", "action"];

  // 1. Element Actions Submenu
  // chrome.contextMenus.create({
  //   id: "context_menu",
  //   title: "Element Actions",
  //   contexts,
  // });
  chrome.contextMenus.create({
    id: "toggleElement",
    // parentId: "context_menu",
    title: "Blur / Unblur",
    contexts,
  });
  chrome.contextMenus.create({
    id: "toggleFocus",
    // parentId: "context_menu",
    title: "Focus Element",
    contexts,
  });
  chrome.contextMenus.create({
    id: "copy_element",
    // parentId: "context_menu",
    title: "Copy Text",
    contexts,
  });
  chrome.contextMenus.create({
    id: "toggleEditable",
    // parentId: "context_menu",
    title: "Edit Text",
    contexts,
  });

  // 2. Left-Click Modes Submenu
  chrome.contextMenus.create({
    id: "mode_menu",
    title: "Click Modes",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_blur",
    parentId: "mode_menu",
    type: "checkbox",
    title: "Blur Mode",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_focus",
    parentId: "mode_menu",
    type: "checkbox",
    title: "Focus Mode",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_copy",
    parentId: "mode_menu",
    type: "checkbox",
    title: "Copy Mode",
    contexts,
  });
  chrome.contextMenus.create({
    id: "mode_edit",
    parentId: "mode_menu",
    type: "checkbox",
    title: "Edit Mode",
    contexts,
  });

  // 3. Text Case Submenu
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

  chrome.contextMenus.create({
    id: "global_controls",
    title: "Global Controls",
    contexts,
  });
  // Top-level Global Controls (6 top-level items total)
  chrome.contextMenus.create({
    id: "toggleGlobal",
    parentId: "global_controls",
    type: "checkbox",
    checked: true,
    title: "Global Blur",
    contexts,
  });
  chrome.contextMenus.create({
    id: "unblurAll",
    parentId: "global_controls",
    title: "Unblur All",
    contexts,
  });
  chrome.contextMenus.create({
    id: "resetEdits",
    parentId: "global_controls",
    title: "Reset All Edits",
    contexts,
  });
});

function setMode(mode) {
  chrome.storage.local.set({ mode });
  chrome.contextMenus.update("mode_blur", { checked: mode === "blur" });
  chrome.contextMenus.update("mode_focus", { checked: mode === "focus" });
  chrome.contextMenus.update("mode_copy", { checked: mode === "copy" });
  chrome.contextMenus.update("mode_edit", { checked: mode === "edit" });
}

function sendToTab(action, extra = {}, frameId) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (!tabs[0]?.id) return;
    const options = typeof frameId === "number" ? { frameId } : {};
    chrome.tabs.sendMessage(
      tabs[0].id,
      { action, ...extra },
      options,
      () => chrome.runtime.lastError,
    );
  });
}

chrome.contextMenus.onClicked.addListener((info) => {
  if (info.menuItemId.startsWith("mode_")) {
    const selected = info.menuItemId.replace("mode_", "");
    return setMode(info.checked ? selected : "none");
  }
  if (info.menuItemId === "toggleGlobal") {
    return sendToTab("toggleGlobal", { checked: info.checked });
  }
  // Global reset actions omit frameId so ALL frames (main page + iframes) reset together
  if (info.menuItemId === "unblurAll" || info.menuItemId === "resetEdits") {
    return sendToTab(info.menuItemId);
  }
  // Single-element actions target only the exact frame right-clicked
  sendToTab(info.menuItemId, {}, info.frameId);
});

chrome.commands.onCommand.addListener((cmd) => {
  if (cmd === "unblur-all") return sendToTab("unblurAll");
  chrome.storage.local.get(["mode"], ({ mode }) => {
    if (cmd === "toggle-blur-mode") setMode(mode === "blur" ? "none" : "blur");
    if (cmd === "toggle-focus-mode")
      setMode(mode === "focus" ? "none" : "focus");
    if (cmd === "toggle-copy-mode") setMode(mode === "copy" ? "none" : "copy");
    if (cmd === "toggle-edit-mode") setMode(mode === "edit" ? "none" : "edit");
  });
});

chrome.storage.onChanged.addListener((changes) => {
  if (changes.mode) {
    const mode = changes.mode.newValue;
    chrome.contextMenus.update("mode_blur", { checked: mode === "blur" });
    chrome.contextMenus.update("mode_focus", { checked: mode === "focus" });
    chrome.contextMenus.update("mode_copy", { checked: mode === "copy" });
    chrome.contextMenus.update("mode_edit", { checked: mode === "edit" });
  }
});
