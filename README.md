# UI/UX Agent App

Full-stack web app for an **AI-assisted UI/UX design agent**: planning, wireframes, design review, specifications, accessibility guidance, competitive analysis, and Figma-related help through a **chat-style UI** with streaming replies, optional image attachments, design canvas (Fabric.js), and human-in-the-loop **approve / reject / request revision** on assistant messages.

It is **not** a general-purpose coding agent. Prompt behavior, task routing, and reference material live under [`backend/app/skills/`](backend/app/skills/) (start with [`backend/app/skills/SKILL.md`](backend/app/skills/SKILL.md)).

## Stack

| Layer | Technologies |
|-------|----------------|
| Backend | [FastAPI](https://fastapi.tiangolo.com/), [Motor](https://motor.readthedocs.io/) (async MongoDB), [JWT](https://python-jose.readthedocs.io/) (access tokens), [httpx](https://www.python-httpx.org/) (streaming chat to OpenAI-compatible APIs), [Fernet](https://cryptography.io/) (encrypt user secrets in DB — key derived from `JWT_SECRET`) |
| Frontend | [Vite 6](https://vitejs.dev/), [React 19](https://react.dev/), [React Router 7](https://reactrouter.com/), [Tailwind CSS 4](https://tailwindcss.com/), [Zustand](https://github.com/pmndrs/zustand), [Axios](https://axios-http.com/), Markdown (+ Mermaid), [Fabric.js](https://fabricjs.com/) for canvas |
| Data | MongoDB (documents + [GridFS](https://www.mongodb.com/docs/manual/core/gridfs/) for uploads), Docker Compose for local Mongo only |

## Repository layout

| Path | Description |
|------|-------------|
| [`backend/app/main.py`](backend/app/main.py) | FastAPI app, CORS, lifespan (DB connect), routers mounted under `/api/...` |
| [`backend/app/routes/`](backend/app/routes/) | `auth`, `chat`, `files`, `figma` route modules |
| [`backend/app/services/`](backend/app/services/) | AI streaming, auth/JWT, crypto, GridFS files, Figma REST helpers |
| [`backend/app/skills/`](backend/app/skills/) | Agent system prompt (`SKILL.md`) and task-specific references loaded by [`ai_service.py`](backend/app/services/ai_service.py) |
| [`frontend/src/`](frontend/src/) | Pages (`DashboardPage`, `ChatPage`, login/signup), chat UI, settings, Figma panel |
| [`docker-compose.yml`](docker-compose.yml) | Local **MongoDB 7** on port `27017` (no app containers) |

## Features (high level)

- **Accounts**: signup, login, JWT bearer auth for API calls ([`backend/app/routes/auth.py`](backend/app/routes/auth.py)).
- **Profile / settings**: optional encrypted **Figma personal access token** and **AI API key**; AI **provider** is `litellm_cmu` (CMU LiteLLM-style gateway) or `openrouter` ([`backend/app/schemas/auth.py`](backend/app/schemas/auth.py)).
- **Chat**: Server-Sent Events streaming from `/api/chat`; conversations stored in MongoDB; **task types** (wireframe, user flow, design system, etc.) select which skill references are injected — metadata from [`GET /api/chat/task-types`](backend/app/routes/chat.py).
- **Files**: Authenticated image uploads to GridFS (`image/png`, `jpeg`, `gif`, `webp`, `svg+xml`, max **10 MB**) — [`backend/app/routes/files.py`](backend/app/routes/files.py), [`file_service.py`](backend/app/services/file_service.py).
- **Figma**: Authenticated proxy-style routes to the Figma API using the user’s stored token — [`backend/app/routes/figma.py`](backend/app/routes/figma.py).

## Frontend routes

Defined in [`frontend/src/App.jsx`](frontend/src/App.jsx):

| Path | Purpose |
|------|---------|
| `/login`, `/signup` | Guest-only auth pages |
| `/` | Dashboard (protected) |
| `/chat`, `/chat/:conversationId` | Chat UI (protected) |

## HTTP API overview

All JSON APIs are under **`/api`** except interactive docs.

| Prefix | Auth | Notes |
|--------|------|--------|
| [`/api/auth`](backend/app/routes/auth.py) | Mixed | `signup`, `login` (public); `me`, `profile` GET/PUT (JWT) |
| [`/api/chat`](backend/app/routes/chat.py) | JWT | Stream: `POST /api/chat`; `GET` conversations, `GET` task-types (task-types is public); message approval `PUT .../approve` |
| [`/api/files`](backend/app/routes/files.py) | JWT | Upload, download, delete (GridFS) |
| [`/api/figma`](backend/app/routes/figma.py) | JWT | File info, pages, components, tokens, export (requires Figma token in profile) |
| [`/api/health`](backend/app/main.py) | Public | Liveness / health checks |

Interactive OpenAPI (**Swagger UI**): `/docs` when the backend is running.

## Prerequisites

- **Python** 3.11+ (aligned with common Railway/Nixpacks Python images)
- **Node.js** 20.10+ and npm ([`frontend/package.json`](frontend/package.json) `engines`, [`frontend/nixpacks.toml`](frontend/nixpacks.toml))
- **Docker** (optional): local MongoDB via Compose

## Local development

### 1. MongoDB

From the repository root:

```bash
docker compose up -d
```

Exposes MongoDB on **`localhost:27017`**. Initial database name hint: `uiux_agent` (see [`docker-compose.yml`](docker-compose.yml)); the app uses `MONGO_DB_NAME` from env (default `uiux_agent`).

### 2. Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Environment: copy [`.env.example`](.env.example) from the repo root into **`backend/.env`** and adjust values. The backend loads `.env` relative to the **`backend/`** working directory ([`backend/app/config.py`](backend/app/config.py)).

Run (from `backend/`):

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

- Health: `http://localhost:8000/api/health`
- Docs: `http://localhost:8000/docs`

### 3. Frontend

```bash
cd frontend
npm ci
npm run dev
```

Vite dev server defaults to port **5173** ([`frontend/vite.config.js`](frontend/vite.config.js)). It **proxies** `/api` → `http://localhost:8000`, so you can leave **`VITE_API_URL`** unset locally. The Axios client is in [`frontend/src/api/client.js`](frontend/src/api/client.js).

For a remote backend, set `VITE_API_URL` to the API **origin only** (no path), e.g. `http://localhost:8000` or `https://your-api.up.railway.app`.

**Production static server**: `npm run build` then `npm start` runs [`serve`](https://github.com/vercel/serve) on **`PORT`** (or `3000`) — see [`frontend/package.json`](frontend/package.json).

## Environment variables (backend)

Defined in [`backend/app/config.py`](backend/app/config.py). With default Pydantic Settings behavior, environment names match fields in **SCREAMING_SNAKE_CASE** (e.g. `mongo_url` → `MONGO_URL`).

| Variable | Purpose |
|----------|---------|
| `MONGO_URL` | MongoDB URI (`mongodb://localhost:27017` locally; Atlas `mongodb+srv://...` in production). |
| `MONGO_DB_NAME` | Database name (default `uiux_agent`). |
| `JWT_SECRET` | Signs JWTs **and** derives the Fernet key used to encrypt at-rest **Figma tokens** and **AI API keys** ([`crypto_service.py`](backend/app/services/crypto_service.py)). Use a strong random value in production; **changing it invalidates existing ciphertext** until users re-save secrets. |
| `JWT_ALGORITHM` | Default `HS256`. |
| `JWT_EXPIRY_HOURS` | Access token lifetime. |
| `LITELLM_BASE_URL` | Base URL for the CMU / OpenAI-compatible gateway when `ai_provider` is `litellm_cmu`. |
| `LITELLM_API_KEY` | Reserved in config for optional dev/fallback; chat uses the **per-user** key from profile only ([`config.py`](backend/app/config.py) comment). |
| `LITELLM_DEFAULT_MODEL` | Default model when the client does not pass one. |
| `OPENROUTER_API_BASE_URL` | OpenRouter API base when `ai_provider` is `openrouter`. |
| `OPENROUTER_DEFAULT_MODEL` | Default OpenRouter model id. |
| `BACKEND_HOST` / `BACKEND_PORT` | Useful for local runs; Railway uses `$PORT` in the start command. |
| `CORS_ORIGINS` | Comma-separated browser origins (not in root `.env.example` — add in `backend/.env`, e.g. `http://localhost:5173` and your deployed frontend URL). |

**Chat requirement**: each user must add an **AI API key** in Settings before `POST /api/chat` succeeds; the key is sent as `Bearer` to the chosen provider’s `.../chat/completions` endpoint ([`ai_service.py`](backend/app/services/ai_service.py)).

## Production (Railway)

Use **two** services (backend + frontend) unless you host the SPA elsewhere.

**Backend**

- Railway **Root Directory**: `backend`
- Start command: see [`backend/railway.toml`](backend/railway.toml) — `uvicorn app.main:app --host 0.0.0.0 --port $PORT --proxy-headers`
- Health check: **`/api/health`**
- Set `MONGO_URL`, `JWT_SECRET`, `CORS_ORIGINS`, and any default model/base URLs you depend on.

**Frontend**

- **Root Directory**: `frontend`
- Build: `npm run build` (Nixpacks runs this automatically when detected)
- **Build-time** env: `VITE_API_URL` = public backend origin, **no trailing slash** — see [`frontend/railway.toml`](frontend/railway.toml)

**MongoDB Atlas**

- Use `mongodb+srv://...` in `MONGO_URL`
- **Network Access**: allow your platform’s egress IPs (or `0.0.0.0/0` only if you accept the security tradeoff for experiments)

## Further reading

- Agent workflows, approval loop, and task routing: [`backend/app/skills/SKILL.md`](backend/app/skills/SKILL.md)
