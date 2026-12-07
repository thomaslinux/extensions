const chkBlur = document.getElementById("chk-blur");
const chkCopy = document.getElementById("chk-copy");

function send(action, data = {}, cb) {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id)
      chrome.tabs.sendMessage(tabs[0].id, { action, ...data }, cb);
  });
}

// Sync checkboxes when popup opens
send("getState", {}, (res) => {
  if (!res) return;
  chkBlur.checked = res.activeMode === "blur";
  chkCopy.checked = res.activeMode === "copy";
});

// Handle checkbox toggles
chkBlur.addEventListener("change", () => {
  if (chkBlur.checked) chkCopy.checked = false;
  send("setMode", { mode: chkBlur.checked ? "blur" : "none" });
});

chkCopy.addEventListener("change", () => {
  if (chkCopy.checked) chkBlur.checked = false;
  send("setMode", { mode: chkCopy.checked ? "copy" : "none" });
});

document
  .getElementById("btn-unblur")
  .addEventListener("click", () => send("unblurAll"));
