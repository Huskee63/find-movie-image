const express = require('express');
const axios = require('axios');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const { URL } = require('url');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const FRONTEND_ORIGIN = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
app.use(cors({ origin: FRONTEND_ORIGIN }));
app.use(express.json());

// (static serving moved to after API routes in packaged server)

const TMDB_KEY = process.env.TMDB_API_KEY;
if (!TMDB_KEY) console.warn('Warning: TMDB_API_KEY not set in .env');

const TMDB_API = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/w500';

app.get('/api/search', async (req, res) => {
  const title = req.query.title;
  if (!title) return res.status(400).json({ error: 'title query required' });
  try {
    const r = await axios.get(`${TMDB_API}/search/movie`, {
      params: { api_key: TMDB_KEY, query: title, include_adult: false }
    });
    const results = (r.data.results || []).map(m => ({ id: m.id, title: m.title, release_date: m.release_date }));
    res.json({ results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/images', async (req, res) => {
  const movieId = req.query.movieId;
  if (!movieId) return res.status(400).json({ error: 'movieId query required' });
  try {
    const r = await axios.get(`${TMDB_API}/movie/${movieId}/images`, { params: { api_key: TMDB_KEY } });
    const posters = (r.data.posters || []).map((p, idx) => ({ id: `poster-${idx}`, url: `${TMDB_IMAGE_BASE}${p.file_path}`, type: 'poster' }));
    const backdrops = (r.data.backdrops || []).map((p, idx) => ({ id: `backdrop-${idx}`, url: `${TMDB_IMAGE_BASE}${p.file_path}`, type: 'backdrop' }));
    res.json({ images: posters.concat(backdrops) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/download', async (req, res) => {
  const imageUrl = req.query.imageUrl;
  if (!imageUrl) return res.status(400).json({ error: 'imageUrl query required' });
  const titleParam = req.query.title || '';
  try {
    // Prevent proxying arbitrary URLs — only allow TMDB image server
    if (!imageUrl.startsWith(TMDB_IMAGE_BASE)) {
      return res.status(400).json({ error: 'imageUrl must be from TMDB image server' });
    }

    // Parse filename/extension from URL pathname
    let originalFileName = 'image';
    try {
      const parsed = new URL(imageUrl);
      originalFileName = path.basename(parsed.pathname) || originalFileName;
    } catch (e) {
      originalFileName = (imageUrl.split('/').pop().split('?')[0]) || originalFileName;
    }

    // Include common headers to avoid blocking by remote host
    const response = await axios.get(imageUrl, {
      responseType: 'stream',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; find-movie-image/1.0)',
        'Referer': 'https://www.themoviedb.org/'
      }
    });

    // Build filename from provided title (if any) + timestamp + extension
    const ext = path.extname(originalFileName) || '';
    let finalExt = ext;
    if (!finalExt) {
      const ct = (response.headers['content-type'] || '').split(';')[0].trim();
      if (ct === 'image/jpeg') finalExt = '.jpg';
      else if (ct === 'image/png') finalExt = '.png';
      else if (ct === 'image/webp') finalExt = '.webp';
      else finalExt = '';
    }

    // sanitize title to a safe filename fragment
    let baseTitle = (titleParam || '').toString();
    baseTitle = baseTitle.replace(/[^a-z0-9 _-]/gi, '').trim().replace(/\s+/g, '-').slice(0, 100) || 'movie';
    const finalFileName = `${baseTitle}-${Date.now()}${finalExt}`;

    const disposition = `attachment; filename="${finalFileName}"`;
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/octet-stream');
    if (response.headers['content-length']) res.setHeader('Content-Length', response.headers['content-length']);
    res.setHeader('Content-Disposition', disposition);
    response.data.pipe(res);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Serve built client assets if present (server/public)
const staticDir = path.join(__dirname, 'public');
if (fs.existsSync(staticDir)) {
  app.use(express.static(staticDir));
  app.get('*', (req, res) => res.sendFile(path.join(staticDir, 'index.html')));
}

app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
