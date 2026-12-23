// A tiny local web server, for trying the game on this computer:  node tools/serve.mjs [port]
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('..', import.meta.url)), port = +(process.argv[2] || 8123);
const type = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };
http.createServer(async (q, r) => {
  const p = normalize(decodeURIComponent(new URL(q.url, 'http://x').pathname)).replace(/^([/\\]|\.\.)+/, '') || 'index.html';
  try { const d = await readFile(join(root, p)); r.writeHead(200, { 'content-type': type[extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }); r.end(d); } catch { r.writeHead(404); r.end('not here'); }
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
