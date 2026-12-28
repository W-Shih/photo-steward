// Preview the selected image, submit it for analysis, and display the result.
// Each ID connects JavaScript to a DOM element created from index.html.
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
    UNSUPPORTED_LANGUAGE: "Select English or Traditional Chinese and try again.",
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
    UNSUPPORTED_LANGUAGE: "請選擇英文或繁體中文後再試。",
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

// Keep interaction state for this browser tab.
let selection = null;
let previewUrl = null;
let activeRequest = null;
let language = defaultLanguage;
// Store the message key so the current status can be translated.
let statusMessage = { key: "idle", isError: false };
let copyMessage = "";

function renderStatus() {
  const { key, isError } = statusMessage;
  status.textContent = key ? messages[language][key] : "";
  status.classList.toggle("error", isError);
  status.hidden = !key;
}

function showStatus(key, isError = false) {
  statusMessage = { key, isError };
  renderStatus();
}

function showCopyStatus(key) {
  copyMessage = key;
  copyStatus.textContent = key ? messages[language][key] : "";
}

function renderControls() {
  const text = messages[language];
  analyze.disabled = !selection || Boolean(activeRequest);
  analyze.textContent = activeRequest ? text.analyzing : text.analyze;
  byId("picker-label").textContent = selection ? text.replaceImage : text.chooseImage;
}

function renderLanguage() {
  // Refresh interface text. Previously returned analysis stays in its original language.
  const text = messages[language];
  document.documentElement.lang = language;
  languagePicker.value = language;
  for (const element of document.querySelectorAll("[data-message]")) {
    element.textContent = text[element.dataset.message];
  }
  preview.alt = text.previewAlt;
  renderControls();
  renderStatus();
  showCopyStatus(copyMessage);
}

try {
  const savedLanguage = localStorage.getItem(languageStorageKey);
  if (Object.hasOwn(messages, savedLanguage)) language = savedLanguage;
} catch {
  // The language picker still works when the browser blocks storage.
}
renderLanguage();

languagePicker.addEventListener("change", () => {
  // Changing the language updates the DOM and saved preference without submitting the form.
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
  result.hidden = true;
  showCopyStatus("");
  renderControls();
  // Release the previous local preview before replacing it.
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
  // The object URL points to the local file. Previewing does not send a request.
  previewUrl = URL.createObjectURL(file.slice(0, file.size, type));
  preview.src = previewUrl;
  preview.hidden = false;
  byId("upload-invite").hidden = true;
  byId("file-name").textContent = file.name;
  byId("file-name").hidden = false;
  showStatus("ready");
  renderControls();
}

// The file picker and drop handler both use selectFile.
input.addEventListener("change", () => {
  if (input.files.length) selectFile(input.files[0]);
  // Clear the picker so choosing the same file can fire change again.
  input.value = "";
});

dropzone.addEventListener("dragover", (event) => {
  // Allow a drop on this element by canceling the default drag behavior.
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

function renderResult(analysis, resultLanguage) {
  // Render model output as plain text so the browser does not interpret it as HTML.
  byId("category").textContent = analysis.category;
  byId("summary").textContent = analysis.summary;
  byId("filename").textContent = analysis.filename;
  // Turn each JSON tag into one list item before replacing the list.
  const tags = analysis.tags.map(({ group, value }) => {
    const tag = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = group;
    tag.append(label, document.createTextNode(value));
    return tag;
  });
  byId("tags").replaceChildren(...tags);
  for (const id of ["category", "summary", "tags", "filename"]) {
    byId(id).lang = resultLanguage;
  }
  showStatus("");
  result.hidden = false;
}

byId("upload-form").addEventListener("submit", async (event) => {
  // Keep the current page open and send the request with fetch.
  event.preventDefault();
  if (!selection || activeRequest) return;
  const request = new AbortController();
  // The result keeps the language selected when this request began.
  const requestLanguage = language;
  activeRequest = request;
  renderControls();
  result.hidden = true;
  showCopyStatus("");
  showStatus("loading");
  try {
    // Send raw image bytes to our backend, which supplies the AI Builders token.
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: {
        "Content-Type": selection.type,
        "X-Analysis-Language": requestLanguage,
      },
      body: selection.file,
      signal: request.signal,
    });
    const data = await response.json();
    // A response for a previous selection must never replace the current result.
    if (request !== activeRequest) return;
    // An HTTP error still returns a Response. The status determines whether it is OK.
    if (response.ok) renderResult(data, requestLanguage);
    else {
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
  try {
    await navigator.clipboard.writeText(byId("filename").textContent);
    showCopyStatus("copied");
  } catch {
    showCopyStatus("copyFailed");
  }
});
