# AI 視覺看圖管家

[English (US)](README.md) · 繁體中文（台灣）

## 在本機執行

使用 `uv` 在專案目錄啟動本機服務，然後開啟 [http://127.0.0.1:8000](http://127.0.0.1:8000)。

```powershell
uv --no-cache run --offline python app.py
```

若還沒設定金鑰，將 `.env.example` 複製為 `.env` 並填入 `AI_BUILDER_TOKEN`。也可以由執行服務的環境提供同名變數。使用 `--port 8001` 可更換連接埠。

可在語言選單選擇 **English (US)** 或 **繁體中文（台灣）**。介面預設為美式英文，並會在瀏覽器記住你的選擇。選擇一張 JPG、PNG 或 WebP 圖片（上限 8 MB）後，按下 **Analyze image** 或 **分析圖片**。後端透過 AI Builders 的 `gemini-3.8-flash` 取得圖片類別、核心文字摘要、結構化標籤和建議檔名。如果本機的 `sample_cards/` 有隨課圖片，可用來自測。

每次分析只呼叫模型一次，同時取得英文和繁體中文的結果。瀏覽器會把目前圖片的兩個版本保留在記憶體中。切換語言時，介面、分析結果和畫面上的錯誤訊息都會更新，無須再發出請求。

本機模式預設只監聽 `127.0.0.1`。後端會將上傳的圖片送至 AI Builders 分析，應用程式只在記憶體中處理圖片。你可以複製建議檔名，再自行替檔案重新命名。

## 分析 API

`POST /api/analyze` 接受原始圖片資料，並以 `Content-Type` 標示圖片格式。成功時會回傳 `results.en-US` 和 `results.zh-TW`，兩個版本各有 `category`、`summary`、`tags` 和 `filename`。錯誤會在 `error` 欄位回傳固定代碼，例如 `IMAGE_TOO_LARGE`，由瀏覽器依目前的介面語言顯示對應訊息。

## 使用 Docker 部署

使用專案根目錄的 [Dockerfile](Dockerfile) 建置映像。容器在 `0.0.0.0` 上以單一 HTTP 程序提供網頁和 API。請將主機平台的流量導向容器的 `PORT`，預設為 `8000`。

透過主機平台的機密設定，在執行時提供後端 `AI_BUILDER_TOKEN`，讓分析 API 能呼叫 AI Builders。若網站對外使用 HTTPS，請把 `PHOTO_STEWARD_PUBLIC_ORIGIN` 設成網站的來源，例如 `https://photos.example.com`，尾端省略斜線。後端會用這個值驗證經過反向代理的瀏覽器上傳請求。

使用 `GET /healthz` 檢查 HTTP 服務是否有回應。

## 專案協作規範

[English (US)](AGENTS.md) · [繁體中文（台灣）](translations/agent-guidelines.zh-TW.md)

Agent 以 `AGENTS.md` 為規範來源。繁體中文版供使用者閱讀，只有使用者要求查閱或更新中文版規範時，agent 才需要開啟。
