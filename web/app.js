// Preview the selected image, submit it for analysis, and display the result.
const byId = (id) => document.getElementById(id);
const input = byId("image");
const dropzone = byId("dropzone");
const preview = byId("preview");
const analyze = byId("analyze");
const status = byId("status");
const result = byId("result");
const copyStatus = byId("copy-status");
const maxBytes = 8 * 1024 * 1024;
const mimeByExtension = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};
const supportedTypes = new Set(Object.values(mimeByExtension));

let selection = null;
let previewUrl = null;
let activeRequest = null;

function showStatus(message, isError = false) {
  status.textContent = message;
  status.classList.toggle("error", isError);
  status.hidden = !message;
}

function selectFile(file) {
  // Cancel the pending browser request and clear the previous image's results.
  activeRequest?.abort();
  activeRequest = null;
  selection = null;
  result.hidden = true;
  copyStatus.textContent = "";
  analyze.disabled = true;
  analyze.textContent = "分析圖片";
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = null;
  preview.removeAttribute("src");
  preview.hidden = true;
  byId("upload-invite").hidden = false;
  byId("picker-label").textContent = "選擇圖片";
  byId("file-name").hidden = true;

  // The extension is a fallback when the browser does not report a supported type.
  const extension = file.name.split(".").at(-1).toLowerCase();
  const type = supportedTypes.has(file.type) ? file.type : mimeByExtension[extension];
  if (!supportedTypes.has(type)) {
    showStatus("請上傳 JPG、PNG 或 WebP 圖片。", true);
    return;
  }
  if (file.size === 0 || file.size > maxBytes) {
    showStatus(file.size ? "圖片大小上限為 8 MB。" : "這個檔案是空的，請選擇其他圖片。", true);
    return;
  }

  selection = { file, type };
  // A local object URL lets the browser preview the image before upload.
  previewUrl = URL.createObjectURL(file.slice(0, file.size, type));
  preview.src = previewUrl;
  preview.hidden = false;
  byId("upload-invite").hidden = true;
  byId("picker-label").textContent = "更換圖片";
  byId("file-name").textContent = file.name;
  byId("file-name").hidden = false;
  showStatus("圖片已就緒，按「分析圖片」開始。");
  analyze.disabled = false;
}

input.addEventListener("change", () => {
  if (input.files.length) selectFile(input.files[0]);
  input.value = "";
});

dropzone.addEventListener("dragover", (event) => {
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

function renderResult(analysis) {
  // Render model output as plain text so the browser does not interpret it as HTML.
  byId("category").textContent = analysis.category;
  byId("summary").textContent = analysis.summary;
  byId("filename").textContent = analysis.filename;
  const tags = analysis.tags.map(({ group, value }) => {
    const tag = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = group;
    tag.append(label, document.createTextNode(value));
    return tag;
  });
  byId("tags").replaceChildren(...tags);
  showStatus("");
  result.hidden = false;
}

byId("upload-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!selection || activeRequest) return;
  const request = new AbortController();
  activeRequest = request;
  analyze.disabled = true;
  analyze.textContent = "分析中…";
  result.hidden = true;
  copyStatus.textContent = "";
  showStatus("正在分析圖片，請稍候。");
  try {
    // Send raw image bytes to our backend, which supplies the AI Builders token.
    const response = await fetch("/api/analyze", {
      method: "POST",
      headers: { "Content-Type": selection.type },
      body: selection.file,
      signal: request.signal,
    });
    const data = await response.json();
    // A response for a previous selection must never replace the current result.
    if (request !== activeRequest) return;
    if (response.ok) renderResult(data);
    else showStatus(data.error || "分析失敗，請重試。", true);
  } catch {
    if (request === activeRequest) showStatus("無法連線至看圖管家，請稍後再試。", true);
  } finally {
    if (request === activeRequest) {
      activeRequest = null;
      analyze.disabled = false;
      analyze.textContent = "分析圖片";
    }
  }
});

byId("copy-name").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(byId("filename").textContent);
    copyStatus.textContent = "已複製檔名。";
  } catch {
    copyStatus.textContent = "無法使用剪貼簿，請手動選取並複製檔名。";
  }
});
