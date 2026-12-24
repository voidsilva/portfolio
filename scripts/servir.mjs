// Serve out/ do mesmo jeito que o GitHub Pages: endereço sem .html e 404.html nos erros.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, normalize } from 'node:path';

const root = join(process.cwd(), 'out');
const port = Number(process.env.PORT ?? 4310);
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2', '.xml': 'application/xml', '.txt': 'text/plain; charset=utf-8' };

const read = (path) => readFile(join(root, path)).then((body) => ({ body, type: types[extname(path)] ?? 'application/octet-stream' })).catch(() => null);

createServer(async (req, res) => {
  let path;
  try {
    path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname));
  } catch {
    res.writeHead(400).end();
    return;
  }
  const file = path === '/' ? await read('index.html') : ((await read(path)) ?? (await read(`${path}.html`)));
  if (file) {
    res.writeHead(200, { 'content-type': file.type }).end(file.body);
    return;
  }
  const missing = await read('404.html');
  res.writeHead(404, { 'content-type': types['.html'] }).end(missing?.body);
}).listen(port, () => console.log(`http://localhost:${port}`));
