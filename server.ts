import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import {isVoiceSceneKey, VOICE_LINES} from './src/config/voiceScript.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// All 27 Bengali neural voice MP3 clips (bn-BD-NabanitaNeural) live permanently
// under /public/assets/voice/. If a new/edited line isn't on disk yet, the server
// falls back to the free, unlimited Google Translate Bengali TTS endpoint.
const PUBLIC_VOICE_DIR = path.resolve(__dirname, 'public', 'assets', 'voice');
const TEMP_CACHE_DIR = path.resolve('/tmp', 'arpita-voice-cache');

try {
  fs.mkdirSync(PUBLIC_VOICE_DIR, {recursive: true});
  fs.mkdirSync(TEMP_CACHE_DIR, {recursive: true});
} catch {
  // Fallback to in-memory cache
}

const voiceCache = new Map<string, Buffer>();
const inFlightRequests = new Map<string, Promise<Buffer>>();

function readCachedMp3(key: string): Buffer | null {
  const mem = voiceCache.get(key);
  if (mem) return mem;

  const candidates = [
    path.join(PUBLIC_VOICE_DIR, `${key}.mp3`),
    path.join(TEMP_CACHE_DIR, `${key}.mp3`),
  ];

  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath)) {
        const buf = fs.readFileSync(filePath);
        if (buf.length > 500) {
          voiceCache.set(key, buf);
          return buf;
        }
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

function writeCachedMp3(key: string, buf: Buffer): void {
  voiceCache.set(key, buf);
  for (const dir of [PUBLIC_VOICE_DIR, TEMP_CACHE_DIR]) {
    try {
      fs.writeFileSync(path.join(dir, `${key}.mp3`), buf);
    } catch {
      // Ignore write failure on read-only path
    }
  }
}

/** Splits Bengali text into chunks under 180 chars on natural punctuation boundaries. */
function splitBengaliChunks(text: string, maxLen = 175): string[] {
  const parts = text
    .split(/(?<=[।!?—,])\s*/)
    .map((p) => p.trim())
    .filter(Boolean);

  const chunks: string[] = [];
  let current = '';

  for (const part of parts) {
    if (!current) {
      current = part;
    } else if ((current + ' ' + part).length <= maxLen) {
      current += ' ' + part;
    } else {
      chunks.push(current);
      current = part;
    }
  }
  if (current) chunks.push(current);

  // Guard against any unusually long single clause
  const finalChunks: string[] = [];
  for (const chunk of chunks) {
    if (chunk.length <= maxLen) {
      finalChunks.push(chunk);
    } else {
      const words = chunk.split(/\s+/);
      let line = '';
      for (const word of words) {
        if (!line) line = word;
        else if ((line + ' ' + word).length <= maxLen) line += ' ' + word;
        else {
          finalChunks.push(line);
          line = word;
        }
      }
      if (line) finalChunks.push(line);
    }
  }

  return finalChunks.length ? finalChunks : [text.slice(0, maxLen)];
}

/** Free, unlimited, zero-key Google Translate Bengali TTS fallback. */
async function synthesizeFreeBengaliMp3(key: keyof typeof VOICE_LINES): Promise<Buffer> {
  const cached = readCachedMp3(key);
  if (cached) return cached;

  const existing = inFlightRequests.get(key);
  if (existing) return existing;

  const line = VOICE_LINES[key];
  const promise = (async () => {
    const chunks = splitBengaliChunks(line.text);
    const buffers: Buffer[] = [];

    for (const chunk of chunks) {
      const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=bn&client=tw-ob&q=${encodeURIComponent(
        chunk
      )}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 8000);
      try {
        const res = await fetch(url, {
          headers: {
            'User-Agent': 'Mozilla/5.0',
          },
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Free TTS returned HTTP ${res.status}`);
        }
        const ab = await res.arrayBuffer();
        const buf = Buffer.from(ab);
        if (buf.length < 500) {
          throw new Error('Free TTS returned empty audio');
        }
        buffers.push(buf);
      } finally {
        clearTimeout(timer);
      }
    }

    const combined = Buffer.concat(buffers);
    writeCachedMp3(key, combined);
    return combined;
  })();

  inFlightRequests.set(key, promise);
  try {
    return await promise;
  } finally {
    inFlightRequests.delete(key);
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({limit: '16kb'}));

  app.get('/api/voice-status', (_req, res) => {
    const cachedKeys: string[] = [];
    for (const key of Object.keys(VOICE_LINES)) {
      if (readCachedMp3(key)) cachedKeys.push(key);
    }
    res.json({
      mode: 'free-bengali-neural-mp3',
      rateLimited: false,
      cachedKeys,
    });
  });

  app.post('/api/voice', async (req, res) => {
    const {key} = req.body ?? {};
    if (!isVoiceSceneKey(key)) {
      res.status(400).json({error: 'Invalid voice scene key.'});
      return;
    }

    try {
      const mp3Buffer = await synthesizeFreeBengaliMp3(key);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=604800');
      res.send(mp3Buffer);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Unable to fetch Bengali voice audio.';
      console.warn(`[voice] "${key}" fallback error: ${message}`);
      res.setHeader('X-Voice-Fallback', 'unavailable');
      res.status(204).end();
    }
  });

  if (!isProduction) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
