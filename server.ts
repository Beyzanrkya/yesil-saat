import express from 'express';
import path from 'path';
import fs from 'fs';
import { execSync } from 'child_process';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import explainHandler from './api/gemini/explain';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

// Public static files
const publicDir = path.resolve(__dirname, 'public');
if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}
app.use(express.static(publicDir));

// Route to download project source code as ZIP
app.get('/api/download-zip', (_req, res) => {
  try {
    const zipPath = path.resolve(publicDir, 'yesilsaat_project.zip');

    // Run python script to ensure ZIP is up-to-date with current state
    try {
      execSync('python3 scripts/make_zip.py', { cwd: __dirname });
    } catch (e) {
      console.warn('make_zip script warning:', e);
    }

    if (fs.existsSync(zipPath)) {
      res.setHeader('Content-Type', 'application/zip');
      res.setHeader('Content-Disposition', 'attachment; filename="yesilsaat_project.zip"');
      return res.sendFile(zipPath);
    } else {
      return res.status(500).json({ error: 'ZIP dosyası oluşturulamadı' });
    }
  } catch (err: any) {
    console.error('ZIP generation error:', err);
    return res.status(500).json({ error: 'ZIP indirme hatası: ' + err.message });
  }
});

app.post('/api/gemini/explain', explainHandler);

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server started on http://0.0.0.0:${PORT}`);
  });
}

startServer();
