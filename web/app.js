// Preview the selected image, submit it for analysis, and display the result.
// Read the interaction in this order: selectFile, the form's submit handler,
// and renderResult. The language picker updates the page on a separate path.

// The DOM is the browser's in-memory representation of the HTML page.
// Each ID below connects JavaScript to an element in index.html.
const byId = (id) => document.getElementById(id);
const input = byId("image");
const dropzone = byId("dropzone");
const preview = byId("preview");
const analyze = byId("analyze");
const status = byId("status");
const result = byId("result");
const copyStatus = byId("copy-status");
const languagePicker = byId("language");
const defaultLanguage = "en-US";
const languageStorageKey = "photo-steward-language";
// Interface text and error messages live here. Analysis content comes from the API.
const messages = {
  "en-US": {
    title: "AI Photo Steward",
    brand: "Photo Steward",
    languageLabel: "Language",
    intro: "Find the key details in an image, organize its tags, and give the file a clear name.",
    uploadTitle: "Upload an image",
    dropImage: "Drop an image here",
    chooseImage: "Choose an image",
    replaceImage: "Change image",
    previewAlt: "Selected image preview",
    fileHint: "JPG, PNG, or WebP · Up to 8 MB",
    analyze: "Analyze image",
    analyzing: "Analyzing…",
    privacy: "The server sends your image to AI Builders when you start an analysis.",
    resultTitle: "Analysis results",
    idle: "Choose an image and start the analysis to see results here.",
    ready: "Image ready. Click Analyze image to start.",
    loading: "Analyzing your image. Please wait.",
    category: "Image category",
    summary: "Key text summary",
    tags: "Structured tags",
    filename: "Suggested filename",
    copyName: "Copy",
    copied: "Filename copied.",
    copyFailed: "Clipboard unavailable. Select and copy the filename manually.",
    analysisFailed: "Analysis failed. Please try again.",
    networkError: "Could not reach Photo Steward. Please try again.",
    REQUEST_NOT_ALLOWED: "Upload your image from the Photo Steward page.",
    NOT_FOUND: "This feature is unavailable.",
    SERVER_BUSY: "Photo Steward is busy. Please try again shortly.",
    INVALID_UPLOAD: "The upload request was invalid. Please try again.",
    INVALID_CONTENT_LENGTH: "The upload did not include a valid image size.",
    EMPTY_IMAGE: "The image is empty. Choose another file.",
    IMAGE_TOO_LARGE: "Choose an image no larger than 8 MB.",
    UNSUPPORTED_IMAGE_TYPE: "Choose a JPG, PNG, or WebP image.",
    INVALID_IMAGE: "Could not recognize the image. Check the file format.",
    UPLOAD_TIMEOUT: "The image upload timed out. Please try again.",
    TOKEN_UNAVAILABLE: "The server could not load AI_BUILDER_TOKEN.",
    UPSTREAM_AUTH: "AI Builders could not authenticate the server.",
    UPSTREAM_RATE_LIMIT: "AI Builders is limiting requests. Please try again shortly.",
    UPSTREAM_ERROR: "AI Builders could not process the image.",
    UPSTREAM_TIMEOUT: "The analysis timed out. Please try again.",
    UPSTREAM_UNREACHABLE: "The server could not reach AI Builders. Please try again.",
    INVALID_MODEL_RESPONSE: "The model returned an incomplete result. Please try again.",
  },
  "zh-TW": {
    title: "AI 視覺看圖管家",
    brand: "看圖管家",
    languageLabel: "語言",
    intro: "從圖片擷取重點、整理標籤，為檔案找個好名字。",
    uploadTitle: "上傳圖片",
    dropImage: "拖曳圖片到這裡",
    chooseImage: "選擇圖片",
    replaceImage: "更換圖片",
    previewAlt: "所選圖片預覽",
    fileHint: "JPG、PNG、WebP · 上限 8 MB",
    analyze: "分析圖片",
    analyzing: "分析中…",
    privacy: "開始分析時，圖片會由伺服器送至 AI Builders。",
    resultTitle: "分析結果",
    idle: "選擇圖片並開始分析，結果會顯示在這裡。",
    ready: "圖片已就緒，按「分析圖片」開始。",
    loading: "正在分析圖片，請稍候。",
    category: "圖片類別",
    summary: "核心文字摘要",
    tags: "結構化標籤",
    filename: "建議檔名",
    copyName: "複製",
    copied: "已複製檔名。",
    copyFailed: "無法使用剪貼簿，請手動選取並複製檔名。",
    analysisFailed: "分析失敗，請重試。",
    networkError: "無法連線至看圖管家，請稍後再試。",
    REQUEST_NOT_ALLOWED: "請從看圖管家頁面上傳圖片。",
    NOT_FOUND: "目前無法使用這項功能。",
    SERVER_BUSY: "看圖管家目前忙碌，請稍後再試。",
    INVALID_UPLOAD: "上傳請求格式無效，請重試。",
    INVALID_CONTENT_LENGTH: "上傳請求缺少有效的圖片大小。",
    EMPTY_IMAGE: "這個檔案是空的，請選擇其他圖片。",
    IMAGE_TOO_LARGE: "請選擇不超過 8 MB 的圖片。",
    UNSUPPORTED_IMAGE_TYPE: "請選擇 JPG、PNG 或 WebP 圖片。",
    INVALID_IMAGE: "無法辨識圖片，請檢查檔案格式。",
    UPLOAD_TIMEOUT: "圖片上傳逾時，請重試。",
    TOKEN_UNAVAILABLE: "伺服器無法讀取 AI_BUILDER_TOKEN。",
    UPSTREAM_AUTH: "AI Builders 無法驗證伺服器的金鑰。",
    UPSTREAM_RATE_LIMIT: "AI Builders 暫時限制請求，請稍後再試。",
    UPSTREAM_ERROR: "AI Builders 無法處理這張圖片。",
    UPSTREAM_TIMEOUT: "圖片分析逾時，請重試。",
    UPSTREAM_UNREACHABLE: "伺服器無法連線至 AI Builders，請稍後再試。",
    INVALID_MODEL_RESPONSE: "模型回傳的結果不完整，請重試。",
  },
};
const maxBytes = 8 * 1024 * 1024;
const mimeByExtension = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
const supportedTypes = new Set(Object.values(mimeByExtension));

// This state belongs to the open browser tab. It survives DOM updates.
let selection = null;
let previewUrl = null;
let activeRequest = null;
// Keep both analyses in memory so changing the language only updates the DOM.
let resultsByLanguage = null;
let language = defaultLanguage;
// Keep the status key so a language change can translate the current message.
let statusMessage = { key: "idle", isError: false };

function renderStatus() {
  const { key, isError } = statusMessage;
  status.textContent = key ? messages[language][key] : "";
  // CSS uses .status.error to style this element when it has both classes.
  status.classList.toggle("error", isError);
  status.hidden = !key;
}

function showStatus(key, isError = false) {
  statusMessage = { key, isError };
  renderStatus();
}

function showCopyStatus(key) {
  copyStatus.textContent = key ? messages[language][key] : "";
}

function renderControls() {
  const text = messages[language];
  // Derive whether the submit button is usable from the current browser state.
  analyze.disabled = !selection || Boolean(activeRequest);
  analyze.textContent = activeRequest ? text.analyzing : text.analyze;
  byId("picker-label").textContent = selection ? text.replaceImage : text.chooseImage;
}

function renderLanguage() {
  // data-message on an HTML element names its entry in the messages dictionary.
  const text = messages[language];
  document.documentElement.lang = language;
  languagePicker.value = language;
  for (const element of document.querySelectorAll("[data-message]")) {
    // dataset.message reads the element's data-message attribute.
    element.textContent = text[element.dataset.message];
  }
  preview.alt = text.previewAlt;
  renderControls();
  renderStatus();
  renderResult();
}

try {
  // Only the language preference survives a reload. The analysis stays in memory.
  const savedLanguage = localStorage.getItem(languageStorageKey);
  if (Object.hasOwn(messages, savedLanguage)) language = savedLanguage;
} catch {
  // The language picker still works when the browser blocks storage.
}
renderLanguage();

languagePicker.addEventListener("change", () => {
  // Changing the language updates the DOM and browser storage. Only the form's
  // submit handler sends a new analysis request.
  language = languagePicker.value;
  renderLanguage();
  try {
    localStorage.setItem(languageStorageKey, language);
  } catch {
    // Keep the selection for this page even if it cannot be saved.
  }
});

function selectFile(file) {
  // Cancel the browser's pending fetch and clear the previous result. The
  // server may still finish work that already started.
  activeRequest?.abort();
  activeRequest = null;
  selection = null;
  resultsByLanguage = null;
  result.hidden = true;
  showCopyStatus("");
  renderControls();
  // Release the old preview URL before creating one for a different file.
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  preview.removeAttribute("src");
  preview.hidden = true;
  byId("upload-invite").hidden = false;
  byId("file-name").hidden = true;

  // The extension is a fallback when the browser does not report a supported type.
  const extension = file.name.split(".").at(-1).toLowerCase();
  const type = supportedTypes.has(file.type) ? file.type : mimeByExtension[extension];
  if (!supportedTypes.has(type)) {
    showStatus("UNSUPPORTED_IMAGE_TYPE", true);
    return;
  }
  if (file.size === 0 || file.size > maxBytes) {
    showStatus(file.size ? "IMAGE_TOO_LARGE" : "EMPTY_IMAGE", true);
    return;
  }

  selection = { file, type };
  // The object URL points to the local file in this browser tab. Previewing
  // the image does not make an HTTP request.
  previewUrl = URL.createObjectURL(file.slice(0, file.size, type));
  preview.src = previewUrl;
  preview.hidden = false;
  byId("upload-invite").hidden = true;
  byId("file-name").textContent = file.name;
  byId("file-name").hidden = false;
  showStatus("ready");
  renderControls();
}

// The picker and drag-and-drop handlers share the same file validation.
input.addEventListener("change", () => {
  if (input.files.length) selectFile(input.files[0]);
  // Reset the input so selecting the same file again fires another change event.
  input.value = "";
});

dropzone.addEventListener("dragover", (event) => {
  // Suppressing the default drag behavior allows the browser to fire drop here.
  event.preventDefault();
  dropzone.classList.add("dragging");
});
dropzone.addEventListener("dragleave", (event) => {
  if (!dropzone.contains(event.relatedTarget)) dropzone.classList.remove("dragging");
});
dropzone.addEventListener("drop", (event) => {
  event.preventDefault();
  dropzone.classList.remove("dragging");
  if (event.dataTransfer.files.length) selectFile(event.dataTransfer.files[0]);
});

function renderResult() {
  // Choose the version from the completed upload using the current language.
  if (!resultsByLanguage) return;
  const analysis = resultsByLanguage[language];
  // Render model output as plain text so the browser does not interpret it as HTML.
  byId("category").textContent = analysis.category;
  byId("summary").textContent = analysis.summary;
  byId("filename").textContent = analysis.filename;
  // Turn the JSON tag array into a list of DOM elements and replace the old list.
  const tags = analysis.tags.map(({ group, value }) => {
    const tag = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = group;
    // Add the styled label first and the plain text value second.
    tag.append(label, document.createTextNode(value));
    return tag;
  });
  // Spread passes each list item as its own argument.
  byId("tags").replaceChildren(...tags);
  showCopyStatus("");
  showStatus("");
  result.hidden = false;
}

byId("upload-form").addEventListener("submit", async (event) => {
  // Use fetch instead of the browser's default form submission, which navigates
  // away from the page. This lets us update the current DOM with the response.
  event.preventDefault();
  // Require a valid selection and keep repeated submits from starting another request.
  if (!selection || activeRequest) return;
  const request = new AbortController();
  activeRequest = request;
  renderControls();
  resultsByLanguage = null;
  result.hidden = true;
  showCopyStatus("");
  showStatus("loading");
  try {
    // Send raw image bytes to our backend, which supplies the AI Builders token.
    // The leading slash resolves the endpoint against the current site's origin.
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": selection.type },
      body: selection.file,
      signal: request.signal,
    });
    // fetch gives us an HTTP response. json() reads and parses its body.
    const data = await response.json();
    // A response for a previous selection must never replace the current result.
    if (request !== activeRequest) return;
    // fetch returns a Response for HTTP errors, too. response.ok is true for 2xx.
    if (response.ok) {
      // One response supplies both versions. The picker reuses this object.
      resultsByLanguage = data.results;
      renderResult();
    } else {
      // Translate the server's error code using the current interface language.
      const key = Object.hasOwn(messages[language], data.error) ? data.error : "analysisFailed";
      showStatus(key, true);
    }
  } catch {
    if (request === activeRequest) showStatus("networkError", true);
  } finally {
    if (request === activeRequest) {
      activeRequest = null;
      renderControls();
    }
  }
});

byId("copy-name").addEventListener("click", async () => {
  const shownResults = resultsByLanguage;
  const filename = byId("filename").textContent;
  let feedback = "copied";
  try {
    await navigator.clipboard.writeText(filename);
  } catch {
    feedback = "copyFailed";
  }
  if (shownResults === resultsByLanguage && filename === byId("filename").textContent) {
    showCopyStatus(feedback);
  }
});
