# AI 視覺看圖管家

[English (US)](README.md) · 繁體中文（台灣）

## 在本機執行

使用 `uv` 在專案目錄啟動本機服務，然後開啟 [http://127.0.0.1:8000](http://127.0.0.1:8000)。

```powershell
uv --no-cache run --offline python app.py
```

若還沒設定金鑰，將 `.env.example` 複製為 `.env` 並填入 `AI_BUILDER_TOKEN`。也可以由執行服務的環境提供同名變數。使用 `--port 8001` 可更換連接埠。

可在語言選單選擇 **English (US)** 或 **繁體中文（台灣）**。介面預設為美式英文，並會在瀏覽器記住你的選擇。選擇一張 JPG、PNG 或 WebP 圖片（上限 8 MB）後，按下 **Analyze image** 或 **分析圖片**。後端透過 AI Builders 的 `gemini-3.8-flash` 取得圖片類別、核心文字摘要、結構化標籤和建議檔名。如果本機的 `lesson5_sample_cards/` 有隨課圖片，可用來自測。

每次分析都使用送出圖片時所選的語言。切換語言會更新介面和畫面上已有的錯誤訊息。既有分析結果會保留原本的語言，切換時也不會再次呼叫模型。

本機模式預設只監聽 `127.0.0.1`。後端會將上傳的圖片送至 AI Builders 分析，應用程式只在記憶體中處理圖片。你可以複製建議檔名，再自行替檔案重新命名。

## 分析 API

`POST /api/analyze` 接受原始圖片資料，並以 `Content-Type` 標示圖片格式。瀏覽器用 `X-Analysis-Language` 傳送所選的 `en-US` 或 `zh-TW`。未提供這個標頭時，後端預設使用 `zh-TW`，以相容既有 API 呼叫。兩種語言的回傳欄位相同。錯誤會在 `error` 欄位回傳固定代碼，例如 `IMAGE_TOO_LARGE`，由瀏覽器依目前的介面語言顯示對應訊息。

## 部署至 AI Builders

AI Builders 從公開 GitHub 倉庫指定分支的根目錄讀取 `Dockerfile`。容器用單一 HTTP 程序提供網頁和 API，監聽平台注入的 `PORT`。`GET /healthz` 可檢查 HTTP 服務狀態。

部署請求可參考 `deploy-config.example.json`。設定實際的公開 GitHub 倉庫網址、服務名稱與分支。AI Builders 會在執行時注入 `AI_BUILDER_TOKEN`，部署填寫的 `env_vars` 僅供非敏感設定使用。

## 專案協作規範

[English (US)](AGENTS.md) · [繁體中文（台灣）](translations/agent-guidelines.zh-TW.md)

Agent 以 `AGENTS.md` 為規範來源。繁體中文版供使用者閱讀，只有使用者要求查閱或更新中文版規範時，agent 才需要開啟。
