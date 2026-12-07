let lastClickedElement = null;
const blurredElements = new Set();
let activeMode = "none";

// Load initial mode & stay synced with popup/shortcuts
chrome.storage.local.get(["mode"], ({ mode }) => {
  activeMode = mode || "none";
});
chrome.storage.onChanged.addListener((changes) => {
  if (changes.mode) activeMode = changes.mode.newValue;
});

document.addEventListener(
  "contextmenu",
  (e) => {
    lastClickedElement = e.target;
  },
  true,
);

function toggleBlur(el) {
  if (!el) return;
  if (el.style.filter !== "blur(5px)") {
    el.style.filter = "blur(5px)";
    blurredElements.add(el);
  } else {
    el.style.filter = "";
    blurredElements.delete(el);
  }
}

function copyText(el) {
  if (!el) return;
  navigator.clipboard.writeText(el.innerText || el.textContent);
}

document.addEventListener(
  "click",
  (e) => {
    if (activeMode === "none") return;
    e.preventDefault();
    e.stopPropagation();
    if (activeMode === "blur") toggleBlur(e.target);
    if (activeMode === "copy") copyText(e.target);
  },
  true,
);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggleElement") toggleBlur(lastClickedElement);
  if (msg.action === "copy_element") copyText(lastClickedElement);
  if (msg.action === "toggleGlobal") {
    blurredElements.forEach((el) => {
      el.style.filter = el.style.filter !== "blur(5px)" ? "blur(5px)" : "";
    });
  }
  if (msg.action === "unblurAll") {
    blurredElements.forEach((el) => (el.style.filter = ""));
    blurredElements.clear();
  }
});
