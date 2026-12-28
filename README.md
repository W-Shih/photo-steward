# AI Photo Steward

English (US) · [繁體中文（台灣）](README.zh-TW.md)

## Run locally

From the project directory, start the app with `uv`, then open [http://127.0.0.1:8000](http://127.0.0.1:8000).

```powershell
uv --no-cache run --offline python app.py
```

If you haven't configured a token, copy `.env.example` to `.env` and set `AI_BUILDER_TOKEN`. You can also set the variable in the environment that runs the service. Pass `--port 8001` to use a different port.

Choose **English (US)** or **繁體中文（台灣）** from the language menu. The app starts in American English and remembers your choice in the browser. Choose a JPG, PNG, or WebP image up to 8 MB and click **Analyze image**. The backend calls AI Builders' `gemini-3.8-flash` to return an image category, a summary of the key text, structured tags, and a suggested filename. If you have the course sample images in `sample_cards/`, you can use them to test the app.

Each analysis returns English and Traditional Chinese results from a single model request. The browser keeps both versions in memory for the selected image. Changing languages updates the interface, the analysis results, and any visible error message without sending another request.

Local mode listens on `127.0.0.1` by default. The backend sends uploads to AI Builders for analysis and processes the images in memory. You can copy the filename suggestion and apply it yourself.

## Analysis API

`POST /api/analyze` accepts raw image bytes with the image's `Content-Type`. A successful response includes `results.en-US` and `results.zh-TW`. Each version contains `category`, `summary`, `tags`, and `filename`. Errors return a stable code in the `error` field, such as `IMAGE_TOO_LARGE`. The browser displays the message in the current interface language.

## Deploy to AI Builders

AI Builders reads the `Dockerfile` at the root of the selected branch in a public GitHub repository. The container serves the web page and API from one HTTP process and listens on the platform's `PORT`. Use `GET /healthz` to check the HTTP service.

Use `deploy-config.example.json` as the request template. Fill in the public GitHub repository URL, service name, and branch. AI Builders injects `AI_BUILDER_TOKEN` at runtime. Use `env_vars` for non-sensitive configuration only.

Set `PHOTO_STEWARD_PUBLIC_ORIGIN` in `env_vars` to the site's public HTTPS origin, for example `https://your-service-name.ai-builders.space`. Use the scheme and hostname without a trailing slash so the backend can recognize uploads from the public page behind the proxy.

## Repository guidelines

[English (US)](AGENTS.md) · [繁體中文（台灣）](translations/agent-guidelines.zh-TW.md)

`AGENTS.md` is the source for agent instructions. The Traditional Chinese translation is for human readers. Agents should open it only when the user asks to review or update the Traditional Chinese guidelines.
