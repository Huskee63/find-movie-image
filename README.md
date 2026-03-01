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
