# MuAPI REST API, `muapi-cli`, and Optional Remote MCP

## 1. Two-Step REST API Pattern

All 674 models in `data/models.json` follow the same asynchronous MuAPI workflow:

1. **Optional File Upload (for I2I / I2V / V2V / Lip Sync):**
   `POST https://api.muapi.ai/api/v1/upload_file` (`multipart/form-data`, header `x-api-key: $MUAPI_API_KEY`) -> returns hosted asset URL.
2. **Submit Generation:**
   `POST https://api.muapi.ai/api/v1/<endpoint>` with JSON body + header `x-api-key: $MUAPI_API_KEY` -> returns `{ "request_id": "..." }`.
3. **Poll Result:**
   `GET https://api.muapi.ai/api/v1/predictions/<request_id>/result` until `status === "completed"` -> output URLs in `outputs[0]` or `url`.

## 2. Pre-Installed `muapi-cli` (`v0.2.8`)

Installed in `~/.gemini/config/mcp-runtimes/node_modules/.bin/muapi(.cmd)`:

```bash
muapi auth login
muapi image generate "a serene mountain lake at sunrise" --model flux-dev --download ./outputs
muapi video generate "a dog running on a beach" --model kling-master
muapi audio create "upbeat lo-fi hip hop for studying"
```

## 3. Optional Remote MuAPI Streamable HTTP MCP

Requires a user-supplied `MUAPI_API_KEY` (never hardcode keys in committed files):

- Endpoint: `https://api.muapi.ai/mcp`
- Header: `Authorization: Bearer <MUAPI_API_KEY>`
