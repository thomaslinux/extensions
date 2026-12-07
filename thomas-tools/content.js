let lastRightClickedElement = null;
const blurredElements = new Set();

// Mode states: 'none', 'blur', or 'copy'
let activeMode = "none";

// Track right-clicked elements (for context menu actions)
document.addEventListener(
  "contextmenu",
  (event) => {
    lastRightClickedElement = event.target;
  },
  true,
);

// Helper function to toggle blur on any given element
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

// Helper function to copy text from any given element
function copyElementText(el) {
  if (!el) return;
  const text = el.innerText || el.textContent;
  if (text) {
    navigator.clipboard.writeText(text.trim());
  }
}

// Handle left-clicks when a mode is active
document.addEventListener(
  "click",
  (event) => {
    if (activeMode === "none") return;

    // Prevent links/buttons from triggering normally while in a mode
    event.preventDefault();
    event.stopPropagation();

    if (activeMode === "blur") {
      toggleBlur(event.target);
    } else if (activeMode === "copy") {
      copyElementText(event.target);
      // Optional: brief visual flash to confirm copy
      const originalOutline = event.target.style.outline;
      event.target.style.outline = "2px solid #4CAF50";
      setTimeout(() => {
        event.target.style.outline = originalOutline;
      }, 300);
    }
  },
  true,
);

// Visual hover preview when a mode is active
let hoveredElement = null;
document.addEventListener("mouseover", (event) => {
  if (activeMode === "none") return;
  if (hoveredElement) hoveredElement.style.outline = "";
  hoveredElement = event.target;
  hoveredElement.style.outline =
    activeMode === "blur" ? "2px dashed #ff5252" : "2px dashed #2196F3";
});

document.addEventListener("mouseout", (event) => {
  if (hoveredElement) {
    hoveredElement.style.outline = "";
    hoveredElement = null;
  }
});

// Listen for messages from the context menu and config popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.action) {
    // --- Context Menu Actions ---
    case "toggleElement":
      toggleBlur(lastRightClickedElement);
      break;

    case "copy_element":
      copyElementText(lastRightClickedElement);
      break;

    // --- Config Menu Actions ---
    case "toggleBlurMode":
      activeMode = activeMode === "blur" ? "none" : "blur";
      if (hoveredElement) hoveredElement.style.outline = "";
      sendResponse({ activeMode });
      break;

    case "toggleCopyMode":
      activeMode = activeMode === "copy" ? "none" : "copy";
      if (hoveredElement) hoveredElement.style.outline = "";
      sendResponse({ activeMode });
      break;

    case "unblurAll":
      blurredElements.forEach((el) => {
        el.style.filter = "";
      });
      blurredElements.clear();
      break;

    case "toggleGlobal":
      blurredElements.forEach((el) => {
        el.style.filter = el.style.filter !== "blur(5px)" ? "blur(5px)" : "";
      });
      break;

    case "getState":
      sendResponse({ activeMode });
      break;
  }
});
