# AI Photo Steward

English (US) · [繁體中文（台灣）](README.zh-TW.md)

## Run locally

From the project directory, start the app with `uv`, then open [http://127.0.0.1:8000](http://127.0.0.1:8000).

```powershell
uv --no-cache run --offline python app.py
```

If you haven't configured a token, copy `.env.example` to `.env` and set `AI_BUILDER_TOKEN`. You can also set the variable in the environment that runs the service. Pass `--port 8001` to use a different port.

Choose a JPG, PNG, or WebP image up to 8 MB and click **分析圖片** (Analyze image). The backend calls AI Builders' `gemini-3.8-flash` to return an image category, a summary of the key text, structured tags, and a suggested filename. If you have the course sample images in `lesson5_sample_cards/`, you can use them to test the app.

Local mode listens on `127.0.0.1` by default. The backend sends uploads to AI Builders for analysis and processes the images in memory. You can copy the filename suggestion and apply it yourself.
