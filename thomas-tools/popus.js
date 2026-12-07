const blur = document.getElementById("blur");
const copy = document.getElementById("copy");

// Load saved state when popup opens
chrome.storage.local.get(["mode"], ({ mode }) => {
  blur.checked = mode === "blur";
  copy.checked = mode === "copy";
});

blur.addEventListener("change", () => {
  if (blur.checked) copy.checked = false;
  chrome.storage.local.set({ mode: blur.checked ? "blur" : "none" });
});

copy.addEventListener("change", () => {
  if (copy.checked) blur.checked = false;
  chrome.storage.local.set({ mode: copy.checked ? "copy" : "none" });
});

document.getElementById("unblur").addEventListener("click", () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id)
      chrome.tabs.sendMessage(tabs[0].id, { action: "unblurAll" });
  });
});
