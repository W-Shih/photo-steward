# Repository Guidelines

1. **Code comments.** Write all code comments in American English (`en-US`).
2. **Version control.** Use Git. Write commit messages in American English and follow Conventional Commits, for example `docs: add repository guidelines`. Keep each commit focused on one small, logically complete task.
3. **Documentation.** Provide user-facing documentation in American English (`en-US`) and Traditional Chinese for Taiwan (`zh-TW`). Use separate files and link between versions near the top of each file. Update both versions together when user-facing content changes.

## Credentials and deployment

- **Backend credentials.** Call the AI Builders API from the backend using `AI_BUILDER_TOKEN` from the server environment. For local development, the backend may read it from an untracked `.env` file. Keep credentials out of frontend code, browser storage, and API responses.
- **Public repository.** Keep `.env`, credential-bearing `.mcp.json` files, and private or test images out of Git commits and the public repository. Keep the applicable ignore rules in place. Commit only a credential-free `.env.example` as the environment template.
- **Deployment.** Follow the `ai-builders-coach` MCP deployment guide when preparing, changing, or running a cloud deployment. Use the platform-injected `AI_BUILDER_TOKEN` and reserve deployment `env_vars` for non-sensitive settings.
