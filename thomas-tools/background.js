// Création des entrées du menu contextuel au clic droit
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "toggleElement",
    title: "Flouter / Déflouter cet élément",
    contexts: ["all"],
  });

  chrome.contextMenus.create({
    id: "copy_element",
    title: "Copier le texte de cet élément",
    contexts: ["all"],
  });

  chrome.contextMenus.create({
    id: "toggleGlobal",
    title: "Basculer le flou global",
    contexts: ["all"],
  });
});

// Envoie un message à l'onglet actif en gérant les erreurs si le content script n'est pas chargé
function sendToActiveTab(action) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const tabId = tabs[0]?.id;
    if (!tabId) return;

    chrome.tabs.sendMessage(tabId, { action }, () => {
      if (chrome.runtime.lastError) {
        // Ignore les pages protégées (ex. chrome:// ou extensions)
      }
    });
  });
}

// Gestion des clics dans le menu contextuel
chrome.contextMenus.onClicked.addListener((info) => {
  if (
    info.menuItemId === "toggleElement" ||
    info.menuItemId === "copy_element" ||
    info.menuItemId === "toggleGlobal"
  ) {
    sendToActiveTab(info.menuItemId);
  }
});

// Gestion des raccourcis clavier définis dans manifest.json
chrome.commands.onCommand.addListener((command) => {
  switch (command) {
    case "toggle-blur-mode":
      sendToActiveTab("toggleBlurMode");
      break;
    case "toggle-copy-mode":
      sendToActiveTab("toggleCopyMode");
      break;
    case "unblur-all":
      sendToActiveTab("unblurAll");
      break;
  }
});
