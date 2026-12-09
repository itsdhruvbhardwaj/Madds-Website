import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { contact } from './contact.mjs';

const directory = fileURLToPath(new URL('../dist', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml',
  '.webp': 'image/webp', '.png': 'image/png',
};

export const server = createServer(async (request, response) => {
  let path;
  try {
    path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  } catch {
    response.writeHead(400).end();
    return;
  }
  const hostname = request.headers.host?.split(':')[0]?.toLowerCase();
  if (hostname === 'workspace.maddsofficial.com' && path === '/') path = '/workspace';
  if (path === '/api/contact') return contact(request, response);
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  const asset = Object.hasOwn(mime, extname(path));
  const file = resolve(directory, '.' + path, ...(!asset ? ['index.html'] : []));
  if (!file.startsWith(directory + sep) || /[:\\\0]/.test(path)) {
    response.writeHead(400).end();
    return;
  }
  try {
    const body = await readFile(file);
    response.writeHead(200, { 'Content-Type': mime[extname(file)] });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch {
    const body = await readFile(resolve(directory, '404.html')).catch(() => 'Page not found. Build the site with npm run build.');
    response.writeHead(404, { 'Content-Type': mime['.html'] });
    response.end(request.method === 'HEAD' ? undefined : body);
  }
});

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const host = process.env.HOST || '0.0.0.0';
  const port = Number(process.env.PORT || 5175);
  server.listen(port, host, () => console.log('Madds Technologies running at http://' + host + ':' + port + '/'));
}
