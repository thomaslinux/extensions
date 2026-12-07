let lastClickedElement = null;
const blurredElements = new Set();
let activeMode = "none"; // "none" | "blur" | "copy"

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

// Left-click handler when a mode is active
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

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.action === "setMode") activeMode = msg.mode;
  if (msg.action === "toggleBlurMode")
    activeMode = activeMode === "blur" ? "none" : "blur";
  if (msg.action === "toggleCopyMode")
    activeMode = activeMode === "copy" ? "none" : "copy";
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
  if (msg.action === "getState") {
    sendResponse({ activeMode });
  }
});
