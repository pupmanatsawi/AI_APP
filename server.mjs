/**
 * เซิร์ฟเวอร์สำหรับรันแอปบนเครื่องตัวเอง — ไม่ต้อง npm install อะไรเลย
 *
 *   node server.mjs
 *
 * แล้วเปิด http://localhost:3000 (หรือเปิดจากมือถือที่ IP เครื่องนี้ พอร์ต 3000)
 *
 * ทำ 2 อย่าง: เสิร์ฟ index.html และ proxy /api/count ไปที่ api/count.js
 * โดยอ่าน OPENAI_API_KEY จากไฟล์ .env.local (ไม่ส่งไปที่ browser)
 */

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { networkInterfaces } from 'node:os';

const ROOT = dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 12 * 1024 * 1024; // 12MB

// ---------- โหลด .env.local / .env เข้า process.env ----------
for (const name of ['.env.local', '.env']) {
  const file = join(ROOT, name);
  if (!existsSync(file)) continue;
  const text = await readFile(file, 'utf8');
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/i);
    if (!m) continue;
    const key = m[1];
    let value = m[2].trim();
    if (/^(['"]).*\1$/.test(value)) value = value.slice(1, -1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

// อ่าน PORT หลังโหลด .env แล้ว เพื่อให้ตั้งค่าในไฟล์ .env.local มีผลด้วย
const PORT = Number(process.env.PORT) || 3000;

const { default: countHandler } = await import('./api/count.js');

// ---------- ตัวช่วยให้ req/res ของ node ใช้กับ handler แบบ Vercel ได้ ----------
function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) {
        reject(new Error('รูปภาพใหญ่เกินไป'));
        req.destroy();
        return;
      }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function decorate(res) {
  res.status = (code) => {
    res.statusCode = code;
    return res;
  };
  res.json = (obj) => {
    const payload = JSON.stringify(obj);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(payload);
    return res;
  };
  return res;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

const server = createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  // --- API ---
  if (url.pathname === '/api/count') {
    decorate(res);
    try {
      req.body = req.method === 'POST' ? await readBody(req) : undefined;
    } catch (err) {
      return res.status(413).json({ error: String(err.message || err) });
    }
    try {
      return await countHandler(req, res);
    } catch (err) {
      console.error(err);
      if (!res.headersSent) return res.status(500).json({ error: 'เซิร์ฟเวอร์ผิดพลาด' });
      return res.end();
    }
  }

  // --- static ---
  const rel = url.pathname === '/' ? '/index.html' : url.pathname;
  if (rel.includes('..')) {
    res.statusCode = 400;
    return res.end('bad path');
  }
  const file = join(ROOT, rel);
  const ext = rel.slice(rel.lastIndexOf('.'));

  try {
    const buf = await readFile(file);
    res.setHeader('Content-Type', MIME[ext] || 'application/octet-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.end(buf);
  } catch {
    res.statusCode = 404;
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.end('ไม่พบไฟล์: ' + rel);
  }
});

server.listen(PORT, () => {
  const lan = Object.values(networkInterfaces())
    .flat()
    .filter((n) => n && n.family === 'IPv4' && !n.internal)
    .map((n) => n.address);

  console.log('');
  console.log('  แอปนับสินค้า พร้อมใช้งานแล้ว');
  console.log('  ─────────────────────────────────────');
  console.log(`  บนเครื่องนี้ : http://localhost:${PORT}`);
  for (const ip of lan) console.log(`  บนมือถือ     : http://${ip}:${PORT}`);
  console.log('');
  if (!process.env.OPENAI_API_KEY) {
    console.log('  [!] ยังไม่พบ OPENAI_API_KEY — สร้างไฟล์ .env.local แล้วใส่');
    console.log('      OPENAI_API_KEY=sk-...');
    console.log('');
  } else {
    console.log(`  โมเดล: ${process.env.OPENAI_MODEL || 'gpt-4o'}`);
    console.log('');
  }
  console.log('  หมายเหตุ: กล้องบนมือถือต้องใช้ผ่าน https หรือ localhost');
  console.log('  ถ้าเปิดจากมือถือด้วย http://<ip> แล้วกล้องไม่ขึ้น ให้ deploy ขึ้น Vercel');
  console.log('');
});
