let lastClickedElement = null;
const blurredElements = new Set();
const focusElementSet = new Set();
const editedElements = new Map(); // Key: DOM element, Value: { html, value }
let activeMode = "none";

function stopEditing(el) {
  if (!el) return;
  el.removeAttribute("contenteditable");
  el.removeAttribute("role");
}

function resetAllEdits() {
  editedElements.forEach((orig, el) => {
    stopEditing(el);
    el.innerHTML = orig.html;
    if (typeof el.value === "string") el.value = orig.value;
  });
  editedElements.clear();
}

chrome.storage.local.get(["mode"], ({ mode }) => (activeMode = mode || "none"));
chrome.storage.onChanged.addListener((changes) => {
  if (changes.mode) {
    if (activeMode === "edit" && changes.mode.newValue !== "edit") {
      editedElements.forEach((_, el) => stopEditing(el));
    }
    activeMode = changes.mode.newValue;
  }
});

document.addEventListener(
  "contextmenu",
  (e) => (lastClickedElement = e.target),
  true,
);

document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && activeMode !== "none") {
    chrome.storage.local.set({ mode: "none" });
  }
});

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

function toggleFocus(el) {
  if (!el) return;
  if (el.style.outline !== "2px solid red") {
    el.style.outline = "2px solid red";
    focusElementSet.add(el);
  } else {
    el.style.outline = "";
    focusElementSet.delete(el);
  }
}

function toggleEditable(el) {
  if (!el) return;
  if (el.isContentEditable) {
    stopEditing(el);
  } else {
    if (!editedElements.has(el)) {
      editedElements.set(el, { html: el.innerHTML, value: el.value });
    }
    el.setAttribute("contenteditable", "true");
    el.setAttribute("role", "textbox");
    el.focus();
  }
}

function copyText(el) {
  if (!el) return;
  const text = el.value || el.innerText || el.textContent;
  if (!text) return;

  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  });
}

function formatCase(str, type) {
  if (type === "case_upper") return str.toUpperCase();
  if (type === "case_lower") return str.toLowerCase();
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

function transformCase(el, type) {
  if (!el) return;
  if (!editedElements.has(el)) {
    editedElements.set(el, { html: el.innerHTML, value: el.value });
  }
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
    // Remove editable state when clicking outside, while keeping history in editedElements
    editedElements.forEach((_, el) => {
      if (el.isContentEditable && !el.contains(e.target)) stopEditing(el);
    });

    if (activeMode === "none") return;
    if (activeMode === "edit" && e.target.isContentEditable) return;

    e.preventDefault();
    e.stopPropagation();

    if (activeMode === "blur") toggleBlur(e.target);
    if (activeMode === "focus") toggleFocus(e.target);
    if (activeMode === "copy") copyText(e.target);
    if (activeMode === "edit") toggleEditable(e.target);
  },
  true,
);

chrome.runtime.onMessage.addListener((msg) => {
  if (msg.action === "toggleElement") toggleBlur(lastClickedElement);
  if (msg.action === "toggleFocus") toggleFocus(lastClickedElement);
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
