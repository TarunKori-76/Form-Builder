const tools = document.querySelectorAll(".tool");
const dropArea = document.getElementById("dropArea");

const settingsEmpty = document.getElementById("settingsEmpty");
const settingsForm = document.getElementById("settingsForm");

const setLabel = document.getElementById("setLabel");
const setPlaceholder = document.getElementById("setPlaceholder");
const setRequired = document.getElementById("setRequired");

const numRules = document.getElementById("numRules");
const textRules = document.getElementById("textRules");
const optionsRules = document.getElementById("optionsRules");

const setMin = document.getElementById("setMin");
const setMax = document.getElementById("setMax");
const setMinLen = document.getElementById("setMinLen");
const setMaxLen = document.getElementById("setMaxLen");
const setPattern = document.getElementById("setPattern");
const setOptions = document.getElementById("setOptions");

const saveFieldBtn = document.getElementById("saveFieldBtn");
const deleteFieldBtn = document.getElementById("deleteFieldBtn");

const previewBtn = document.getElementById("previewBtn");
const modal = document.getElementById("modal");
const closeModal = document.getElementById("closeModal");
const previewForm = document.getElementById("previewForm");
const submitPreview = document.getElementById("submitPreview");
const previewMsg = document.getElementById("previewMsg");

const resetBtn = document.getElementById("resetBtn");
const exportBtn = document.getElementById("exportBtn");

let fields = [];
let selectedId = null;
let draggedFieldId = null;

/* ---------------------------
   TOOLBOX DRAG START
---------------------------- */
tools.forEach(tool => {
  tool.addEventListener("dragstart", (e) => {
    e.dataTransfer.setData("type", tool.dataset.type);
    e.dataTransfer.effectAllowed = "copy";
  });
});

/* ---------------------------
   DROP AREA DRAG EVENTS
---------------------------- */
["dragenter", "dragover"].forEach(evt => {
  dropArea.addEventListener(evt, (e) => {
    e.preventDefault();
    dropArea.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach(evt => {
  dropArea.addEventListener(evt, () => dropArea.classList.remove("dragover"));
});

dropArea.addEventListener("drop", (e) => {
  e.preventDefault();
  const type = e.dataTransfer.getData("type");

  // If dropped from toolbox
  if (type) {
    addField(type);
    renderBuilder();
  }
});

/* ---------------------------
   FIELD MODEL
---------------------------- */
function makeField(type) {
  const id = crypto.randomUUID();

  return {
    id,
    type,
    label: defaultLabel(type),
    placeholder: defaultPlaceholder(type),
    required: false,
    min: "",
    max: "",
    minLen: "",
    maxLen: "",
    pattern: "",
    options: type === "select" || type === "radio"
      ? "Option 1, Option 2, Option 3"
      : ""
  };
}

function defaultLabel(type) {
  const map = {
    text: "Text Field",
    email: "Email",
    number: "Number",
    password: "Password",
    textarea: "Textarea",
    select: "Select",
    checkbox: "Checkbox",
    radio: "Radio",
    date: "Date"
  };
  return map[type] || "Field";
}

function defaultPlaceholder(type) {
  const map = {
    text: "Enter text...",
    email: "Enter email...",
    number: "Enter number...",
    password: "Enter password...",
    textarea: "Write something...",
    select: "",
    checkbox: "",
    radio: "",
    date: ""
  };
  return map[type] || "";
}

function addField(type) {
  // remove empty state
  const empty = dropArea.querySelector(".empty");
  if (empty) empty.remove();

  fields.push(makeField(type));
  selectedId = fields[fields.length - 1].id;
  openSettings(selectedId);
}

/* ---------------------------
   RENDER BUILDER
---------------------------- */
function renderBuilder() {
  dropArea.innerHTML = "";

  if (!fields.length) {
    dropArea.innerHTML = `<div class="empty">Drop fields here ✨</div>`;
    closeSettings();
    return;
  }

  fields.forEach(field => {
    const el = document.createElement("div");
    el.className = "field";
    el.dataset.id = field.id;
    el.draggable = true;

    if (field.id === selectedId) el.classList.add("active");

    el.innerHTML = `
      <div class="field-left">
        <div class="label">${escapeHtml(field.label)}</div>
        <div class="type">${field.type.toUpperCase()}</div>
      </div>
      <div class="drag-handle">≡</div>
    `;

    el.addEventListener("click", () => {
      selectedId = field.id;
      renderBuilder();
      openSettings(field.id);
    });

    // Drag reorder
    el.addEventListener("dragstart", (e) => {
      draggedFieldId = field.id;
      e.dataTransfer.effectAllowed = "move";
    });

    el.addEventListener("dragover", (e) => {
      e.preventDefault();
    });

    el.addEventListener("drop", (e) => {
      e.preventDefault();
      const targetId = field.id;
      reorderFields(draggedFieldId, targetId);
      renderBuilder();
    });

    dropArea.appendChild(el);
  });
}

function reorderFields(fromId, toId) {
  if (!fromId || !toId || fromId === toId) return;

  const fromIndex = fields.findIndex(f => f.id === fromId);
  const toIndex = fields.findIndex(f => f.id === toId);

  if (fromIndex === -1 || toIndex === -1) return;

  const [moved] = fields.splice(fromIndex, 1);
  fields.splice(toIndex, 0, moved);
}

/* ---------------------------
   SETTINGS PANEL
---------------------------- */
function closeSettings() {
  selectedId = null;
  settingsEmpty.classList.remove("hidden");
  settingsForm.classList.add("hidden");
}

function openSettings(id) {
  const f = fields.find(x => x.id === id);
  if (!f) return;

  settingsEmpty.classList.add("hidden");
  settingsForm.classList.remove("hidden");

  setLabel.value = f.label;
  setPlaceholder.value = f.placeholder;
  setRequired.checked = f.required;

  // hide all rule groups first
  numRules.classList.add("hidden");
  textRules.classList.add("hidden");
  optionsRules.classList.add("hidden");

  // show based on field type
  if (f.type === "number") {
    numRules.classList.remove("hidden");
    setMin.value = f.min;
    setMax.value = f.max;
  }

  if (["text", "email", "password", "textarea"].includes(f.type)) {
    textRules.classList.remove("hidden");
    setMinLen.value = f.minLen;
    setMaxLen.value = f.maxLen;
    setPattern.value = f.pattern;
  }

  if (["select", "radio"].includes(f.type)) {
    optionsRules.classList.remove("hidden");
    setOptions.value = f.options;
  }
}

/* ---------------------------
   SAVE + DELETE FIELD
---------------------------- */
saveFieldBtn.addEventListener("click", () => {
  const f = fields.find(x => x.id === selectedId);
  if (!f) return;

  f.label = setLabel.value.trim() || defaultLabel(f.type);
  f.placeholder = setPlaceholder.value.trim();
  f.required = setRequired.checked;

  // number rules
  if (f.type === "number") {
    f.min = setMin.value;
    f.max = setMax.value;
  }

  // text rules
  if (["text", "email", "password", "textarea"].includes(f.type)) {
    f.minLen = setMinLen.value;
    f.maxLen = setMaxLen.value;
    f.pattern = setPattern.value.trim();
  }

  // options
  if (["select", "radio"].includes(f.type)) {
    f.options = setOptions.value.trim() || "Option 1, Option 2";
  }

  renderBuilder();
});

deleteFieldBtn.addEventListener("click", () => {
  if (!selectedId) return;

  fields = fields.filter(f => f.id !== selectedId);
  selectedId = null;

  renderBuilder();
});

/* ---------------------------
   PREVIEW MODAL
---------------------------- */
previewBtn.addEventListener("click", () => {
  if (!fields.length) return;

  previewMsg.textContent = "";
  modal.classList.remove("hidden");
  buildPreviewForm();
});

closeModal.addEventListener("click", () => {
  modal.classList.add("hidden");
});

/* ---------------------------
   BUILD PREVIEW FORM
---------------------------- */
function buildPreviewForm() {
  previewForm.innerHTML = "";

  fields.forEach(f => {
    const wrap = document.createElement("div");
    wrap.className = "preview-field";

    const label = document.createElement("label");
    label.textContent = f.label;

    const error = document.createElement("div");
    error.className = "err";
    error.dataset.err = f.id;
    error.textContent = "";

    const input = createInputForField(f);
    input.dataset.fieldId = f.id;

    // LIVE VALIDATION
    input.addEventListener("input", () => {
      validateOneField(f, input);
    });

    wrap.appendChild(label);
    wrap.appendChild(input);
    wrap.appendChild(error);

    previewForm.appendChild(wrap);
  });
}

function createInputForField(f) {
  let el;

  if (f.type === "textarea") {
    el = document.createElement("textarea");
    el.placeholder = f.placeholder || "";
  }
  else if (f.type === "select") {
    el = document.createElement("select");
    const options = f.options.split(",").map(x => x.trim()).filter(Boolean);
    const first = document.createElement("option");
    first.value = "";
    first.textContent = "Select...";
    el.appendChild(first);

    options.forEach(opt => {
      const o = document.createElement("option");
      o.value = opt;
      o.textContent = opt;
      el.appendChild(o);
    });
  }
  else if (f.type === "checkbox") {
    el = document.createElement("input");
    el.type = "checkbox";
  }
  else if (f.type === "radio") {
    // for radio we create a wrapper div
    const box = document.createElement("div");
    box.style.display = "flex";
    box.style.gap = "10px";
    box.style.flexWrap = "wrap";

    const options = f.options.split(",").map(x => x.trim()).filter(Boolean);

    options.forEach((opt, idx) => {
      const id = `${f.id}_${idx}`;

      const item = document.createElement("label");
      item.style.display = "flex";
      item.style.alignItems = "center";
      item.style.gap = "6px";
      item.style.fontWeight = "700";
      item.style.fontSize = "13px";

      const radio = document.createElement("input");
      radio.type = "radio";
      radio.name = f.id;
      radio.value = opt;

      item.appendChild(radio);
      item.appendChild(document.createTextNode(opt));
      box.appendChild(item);
    });

    box.dataset.fieldId = f.id;
    return box;
  }
  else {
    el = document.createElement("input");
    el.type = f.type;
    el.placeholder = f.placeholder || "";
  }

  // apply html rules
  if (f.required && f.type !== "checkbox" && f.type !== "radio") el.required = true;
  if (f.min !== "" && f.type === "number") el.min = f.min;
  if (f.max !== "" && f.type === "number") el.max = f.max;
  if (f.minLen !== "" && ["text","email","password","textarea"].includes(f.type)) el.minLength = +f.minLen;
  if (f.maxLen !== "" && ["text","email","password","textarea"].includes(f.type)) el.maxLength = +f.maxLen;
  if (f.pattern && ["text","email","password","textarea"].includes(f.type)) el.pattern = f.pattern;

  return el;
}

/* ---------------------------
   SUBMIT VALIDATION
---------------------------- */
submitPreview.addEventListener("click", () => {
  previewMsg.textContent = "";

  const ok = validateAllPreview();

  if (!ok) {
    previewMsg.style.color = "#ef4444";
    previewMsg.textContent = "❌ Please fix errors before submitting.";
    return;
  }

  previewMsg.style.color = "#16a34a";
  previewMsg.textContent = "✅ Form submitted successfully (demo).";
});

function validateAllPreview() {
  let valid = true;

  fields.forEach(f => {
    const input = getPreviewInput(f);
    const result = validateOneField(f, input);
    if (!result) valid = false;
  });

  return valid;
}

function getPreviewInput(f) {
  if (f.type === "radio") {
    return previewForm.querySelector(`[data-field-id="${f.id}"]`);
  }
  return previewForm.querySelector(`[data-field-id="${f.id}"]`);
}

function validateOneField(f, inputEl) {
  const errBox = previewForm.querySelector(`[data-err="${f.id}"]`);
  if (!errBox) return true;

  errBox.textContent = "";

  // checkbox
  if (f.type === "checkbox") {
    if (f.required && !inputEl.checked) {
      errBox.textContent = "This checkbox is required.";
      return false;
    }
    return true;
  }

  // radio
  if (f.type === "radio") {
    const checked = previewForm.querySelector(`input[name="${f.id}"]:checked`);
    if (f.required && !checked) {
      errBox.textContent = "Please select an option.";
      return false;
    }
    return true;
  }

  // normal inputs
  const value = (inputEl.value || "").trim();

  if (f.required && !value) {
    errBox.textContent = "This field is required.";
    return false;
  }

  if (!value) return true; // if not required and empty -> ok

  // number validation
  if (f.type === "number") {
    const num = Number(value);
    if (Number.isNaN(num)) {
      errBox.textContent = "Please enter a valid number.";
      return false;
    }
    if (f.min !== "" && num < Number(f.min)) {
      errBox.textContent = `Minimum value is ${f.min}.`;
      return false;
    }
    if (f.max !== "" && num > Number(f.max)) {
      errBox.textContent = `Maximum value is ${f.max}.`;
      return false;
    }
  }

  // email validation
  if (f.type === "email") {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    if (!emailOk) {
      errBox.textContent = "Please enter a valid email address.";
      return false;
    }
  }

  // min/max length
  if (f.minLen !== "" && value.length < Number(f.minLen)) {
    errBox.textContent = `Minimum length is ${f.minLen}.`;
    return false;
  }
  if (f.maxLen !== "" && value.length > Number(f.maxLen)) {
    errBox.textContent = `Maximum length is ${f.maxLen}.`;
    return false;
  }

  // pattern regex
  if (f.pattern) {
    try {
      const re = new RegExp(f.pattern);
      if (!re.test(value)) {
        errBox.textContent = "Input does not match required pattern.";
        return false;
      }
    } catch {
      errBox.textContent = "Invalid regex pattern in settings.";
      return false;
    }
  }

  return true;
}

/* ---------------------------
   RESET + EXPORT JSON
---------------------------- */
resetBtn.addEventListener("click", () => {
  if (!confirm("Reset the entire form builder?")) return;
  fields = [];
  selectedId = null;
  renderBuilder();
});

exportBtn.addEventListener("click", () => {
  const schema = fields.map(f => ({
    type: f.type,
    label: f.label,
    placeholder: f.placeholder,
    required: f.required,
    min: f.min,
    max: f.max,
    minLen: f.minLen,
    maxLen: f.maxLen,
    pattern: f.pattern,
    options: f.options
  }));

  const json = JSON.stringify(schema, null, 2);
  copyToClipboard(json);

  alert("✅ JSON Schema copied to clipboard!");
});

/* ---------------------------
   HELPERS
---------------------------- */
function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[m]));
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).catch(() => {
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  });
}

// Initial render
renderBuilder();
