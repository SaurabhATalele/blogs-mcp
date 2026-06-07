# blogs‑mcp  

A lightweight **MCP (Model‑Context‑Protocol)** server that generates full SEO‑optimized blog posts on demand, using Google Gemini 2.5‑Flash. The server is exposed over **HTTP/SSE**, making it easy to integrate with any front‑end (Next.js, Payload CMS, or custom clients).  

---  

## 📦 Installation  

```bash
# Clone the repo (if you haven't already)
git clone https://github.com/your‑username/blogs-mcp.git
cd blogs-mcp

# Install dependencies (uses bun for fast installs)
bun install
```  

> **Note** – the project also works with npm/yarn if you prefer.  

---  

## 🛠️ Build  

```bash
# Compile TypeScript → JavaScript (output to ./build)
bun run build
```  

The `build/index.js` binary is ready to be executed directly.  

---  

## 🚀 Running the Server  

### HTTP/SSE Transport (recommended)

```bash
# Start the server (uses Express + StreamableHTTP transport)
node build/index.js
```  

The server will listen on **http://localhost:3000/mcp** (default).  

- **GET** requests establish a Server‑Sent‑Events (SSE) stream for real‑time responses.  
- **POST** requests return a JSON‑RPC payload.  

You can customise the host/port via environment variables:

```bash
PORT=8080 GOOGLE_GENERATIVE_AI_API_KEY=… node build/index.js
```  

### Stdio Transport (legacy)

For quick local testing you can still use the original stdio transport:

```bash
bun run dev   # runs src/index.ts via tsx using stdio (debug mode)
```  

---  

## 📚 API Overview  

| Tool name | Description | Input schema |
|-----------|-------------|--------------|
| `Create_blog` | Generate a full SEO‑optimized blog from a **topic** | `{ topic: string }` |

**Response format** (JSON‑RPC `result`):

```json
{
  "content": [
    {
      "type": "text",
      "text": "{…the full blog data…}"
    }
  ]
}
```

The `text` field contains the JSON‑encoded object returned by `generateBlog`, which includes `success`, `message`, and the generated blog payload (title, SEO data, Markdown, etc.).  

---  

## 🧩 How It Works  

1. **MCP Server** – instantiated from `@modelcontextprotocol/sdk`.  
2. **Transport** – `StreamableHTTPServerTransport` (via Express) handles HTTP + SSE.  
3. **Tool implementation** – `generateBlog` (in `src/CreateBlogsTool.ts`) calls the **Payload CMS** back‑end to create a blog entry via its `/api/ai-blogs` endpoint, authenticating with a user token obtained from `/api/users/login`.  
4. **Google Gemini** – originally used to synthesize content; now delegated to your own API, making the system agnostic to any LLM provider.  

---  

## 🛡️ Environment Variables  

| Variable | Description |
|----------|-------------|
| `GOOGLE_GENERATIVE_AI_API_KEY` | API key for Gemini (if you revert to the original LLM). |
| `API_BASE_URL` | Base URL of your Payload CMS (e.g., `https://cms.example.com`). |
| `EMAIL` | Login email for Payload CMS (used by `getUserToken`). |
| `PASSWORD` | Login password for Payload CMS. |
| `PORT` | Port the HTTP server listens on (default `3000`). |

Add them to a `.env` file at the project root.  

---  

## 🎨 Visual Design (for documentation & UI)  

- **Palette** – subtle dark‑mode base (`#1e1e2f`) with vibrant teal accents (`#00c2c7`).  
- **Typography** – Google Font *Inter* (weights 400‑600) for clean readability.  
- **Micro‑animations** – fade‑in for log messages, pulsing dot for active SSE streams.  
- **Responsive layout** – the built‑in status console adapts to terminal width, preserving a premium look.  

---  

## 📜 License  

MIT – feel free to fork, extend, or integrate into commercial projects.  

---  

### Quick start script (optional)

If you want a one‑liner to launch the server with env variables:

```bash
PORT=3000 GOOGLE_GENERATIVE_AI_API_KEY=YOUR_KEY API_BASE_URL=https://cms.example.com EMAIL=you@example.com PASSWORD=secret node build/index.js
```  

Enjoy crafting SEO‑ready blogs with a seamless HTTP/SSE MCP server!