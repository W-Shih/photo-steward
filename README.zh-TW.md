# AI 視覺看圖管家

[English (US)](README.md) · 繁體中文（台灣）

## 在本機執行

使用 `uv` 在專案目錄啟動本機服務，然後開啟 [http://127.0.0.1:8000](http://127.0.0.1:8000)。

```powershell
uv --no-cache run --offline python app.py
```

若還沒設定金鑰，將 `.env.example` 複製為 `.env` 並填入 `AI_BUILDER_TOKEN`。也可以由執行服務的環境提供同名變數。使用 `--port 8001` 可更換連接埠。

選擇一張 JPG、PNG 或 WebP 圖片（上限 8 MB），按下「分析圖片」後，後端透過 AI Builders 的 `gemini-3.8-flash` 取得圖片類別、核心文字摘要、結構化標籤和建議檔名。如果本機的 `lesson5_sample_cards/` 有隨課圖片，可用來自測。

本機模式預設只監聽 `127.0.0.1`。後端會將上傳的圖片送至 AI Builders 分析，應用程式只在記憶體中處理圖片。你可以複製建議檔名，再自行替檔案重新命名。

## 部署至 AI Builders

AI Builders 從公開 GitHub 倉庫指定分支的根目錄讀取 `Dockerfile`。容器用單一 HTTP 程序提供網頁和 API，監聽平台注入的 `PORT`。`GET /healthz` 可檢查 HTTP 服務狀態。

部署請求可參考 `deploy-config.example.json`。設定實際的公開 GitHub 倉庫網址、服務名稱與分支。AI Builders 會在執行時注入 `AI_BUILDER_TOKEN`，部署填寫的 `env_vars` 僅供非敏感設定使用。

## 專案協作規範

[English (US)](AGENTS.md) · [繁體中文（台灣）](translations/agent-guidelines.zh-TW.md)

Agent 以 `AGENTS.md` 為規範來源。繁體中文版供使用者閱讀，只有使用者要求查閱或更新中文版規範時，agent 才需要開啟。
