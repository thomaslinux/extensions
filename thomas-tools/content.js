let lastClickedElement = null;
const blurredElements = new Set();
const editableElements = new Set();
let activeMode = "none"; // "none" | "blur" | "copy" | "edit"

function removeEditable(el) {
  if (!el) return;
  el.removeAttribute("contenteditable");
  el.removeAttribute("role");
  editableElements.delete(el);
}

function resetAllEdits() {
  editableElements.forEach((el) => removeEditable(el));
}

chrome.storage.local.get(["mode"], ({ mode }) => (activeMode = mode || "none"));
chrome.storage.onChanged.addListener((changes) => {
  if (changes.mode) {
    if (activeMode === "edit" && changes.mode.newValue !== "edit") {
      resetAllEdits();
    }
    activeMode = changes.mode.newValue;
  }
});

document.addEventListener(
  "contextmenu",
  (e) => (lastClickedElement = e.target),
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

function toggleEditable(el) {
  if (!el) return;
  if (editableElements.has(el)) {
    removeEditable(el);
  } else {
    el.setAttribute("contenteditable", "true");
    el.setAttribute("role", "textbox");
    editableElements.add(el);
    el.focus();
  }
}

function copyText(el) {
  if (el)
    navigator.clipboard.writeText(el.value || el.innerText || el.textContent);
}

function formatCase(str, type) {
  if (type === "case_upper") return str.toUpperCase();
  if (type === "case_lower") return str.toLowerCase();
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function transformCase(el, type) {
  if (!el) return;
  if (typeof el.value === "string") {
    el.value = formatCase(el.value, type);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (el.innerText) {
    el.innerText = formatCase(el.innerText, type);
  }
}

document.addEventListener(
  "click",
  (e) => {
    // Remove editable properties from any element clicked outside of
    editableElements.forEach((el) => {
      if (!el.contains(e.target)) removeEditable(el);
    });

    if (activeMode === "none") return;

    // Allow typing inside an already-editable element while Edit Mode is active
    if (activeMode === "edit" && e.target.isContentEditable) return;

    e.preventDefault();
    e.stopPropagation();

    if (activeMode === "blur") toggleBlur(e.target);
    if (activeMode === "copy") copyText(e.target);
    if (activeMode === "edit") toggleEditable(e.target);
  },
  true,
);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggleElement") toggleBlur(lastClickedElement);
  if (msg.action === "toggleEditable") toggleEditable(lastClickedElement);
  if (msg.action === "copy_element") copyText(lastClickedElement);
  if (msg.action === "toggleGlobal") {
    blurredElements.forEach(
      (el) => (el.style.filter = msg.checked ? "blur(5px)" : ""),
    );
  }
  if (msg.action === "unblurAll") {
    blurredElements.forEach((el) => (el.style.filter = ""));
    blurredElements.clear();
  }
  if (msg.action === "resetEdits") resetAllEdits();
  if (msg.action.startsWith("case_"))
    transformCase(lastClickedElement, msg.action);
});
