**Project**
- **Description:** Simple app to search TMDb for movies and download poster/backdrop images. Backend proxies TMDb image requests and serves the built frontend.

**Prerequisites**
- **Node:** Install Node.js 18+ and npm.
- **(Optional) Docker:** If you prefer containerized runs.

**Local development**
- **Backend:** Set `TMDB_API_KEY` in `server/.env` then:

  ```powershell
  cd server
  npm install
  npm start
  ```

- **Frontend (dev):** from the project root:

  ```bash
  cd client
  npm install
  npm run dev
  ```

- The client dev server is proxied to the backend (`/api/*`) via Vite config, so the frontend can call `/api/*` directly.

**Build & Package (Windows script)**
- To produce a self-contained zip containing the server and built frontend, run from the repo root (PowerShell):

  ```powershell
  .\scripts\package_windows.ps1
  ```

- Or use the cross-platform Node script (recommended):

  ```bash
  npm install
  npm run package
  ```

- Output: `find-movie-image-server.zip` in the repo root. It contains the `server` folder with `public/` (built client) and production `node_modules`.

**Run the packaged app on target machine**
- Unzip the archive, create `server/.env` with your TMDb key, then:

  ```powershell
  cd server
  npm start
  ```

- By default the server listens on port `3000` and serves the app at `/`.

**Optional — Docker**
- You can create a Docker image (recommended for reproducible deployment). Example commands if a `Dockerfile` is present at the repo root:

  ```bash
  docker build -t find-movie-image:latest .
  docker run -p 3000:3000 -e TMDB_API_KEY=<your_key> find-movie-image:latest
  ```

**Environment variables**
- `TMDB_API_KEY` — required for TMDb API calls.
- `PORT` — optional, server port (default 3000).
- `FRONTEND_ORIGIN` — optional, dev CORS origin (default http://localhost:5173).

**Troubleshooting**
- If downloads fail, ensure `TMDB_API_KEY` is valid and the server is running.
- If Vite shows ESM plugin errors, use the provided ESM config (`client/vite.config.mjs`).

**Notes**
- The packaging script installs production dependencies into `server/node_modules` so the zip can be run without installing npm on the target. To reduce zip size, you can omit dependency installation and run `npm ci --production` on the target machine instead.

---
If you want, I can also add a cross-platform bash packaging script or a `Dockerfile` and automated `Makefile`/npm script. Which would you prefer next?
# Movie Image Search (TMDb)

This project is a minimal Vite + React frontend and Express backend that lets you search for a movie title, view images from TMDb, and download them locally.

Setup

1. Create a TMDb API key at https://www.themoviedb.org/ and add it to `server/.env` (copy from `.env.example`).

2. Install dependencies and run servers.

Server (in `server/`):

```bash
cd server
npm install
# create .env from .env.example and set TMDB_API_KEY
npm run dev
```

Client (in `client/`):

```bash
cd client
npm install
npm run dev
```

Open the frontend at `http://localhost:5173` and search for a movie title.
